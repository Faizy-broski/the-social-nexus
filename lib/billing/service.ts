import "server-only";
import Stripe from "stripe";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getStripe } from "@/lib/stripe";
import { HttpError } from "@/lib/billing/api";
import { toMinor } from "@/lib/billing/money";
import { upsertInvoice, upsertSubscription } from "@/lib/billing/sync";
import type { InvoiceValues, SubscriptionValues } from "@/lib/validations/billing";

export type BillingClientRow = {
  id: string;
  lead_id: string | null;
  name: string;
  email: string;
  company: string | null;
  phone: string | null;
  stripe_customer_id: string | null;
  default_currency: string;
  notes: string | null;
  created_at: string;
};

export async function getClient(id: string) {
  const { data, error } = await getSupabaseAdmin().from("billing_clients").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  if (!data) throw new HttpError("That client no longer exists.", 404);
  return data as BillingClientRow;
}

/** Every client has exactly one Stripe customer. Idempotency key makes a
 *  double-submit or retry reuse the same customer instead of duplicating it. */
export async function ensureStripeCustomer(client: BillingClientRow) {
  if (client.stripe_customer_id) return client.stripe_customer_id;
  const customer = await getStripe().customers.create(
    {
      name: client.company ? `${client.name} (${client.company})` : client.name,
      email: client.email,
      phone: client.phone ?? undefined,
      metadata: { client_id: client.id },
    },
    { idempotencyKey: `customer-${client.id}` },
  );
  const { error } = await getSupabaseAdmin()
    .from("billing_clients")
    .update({ stripe_customer_id: customer.id })
    .eq("id", client.id);
  if (error) throw error;
  return customer.id;
}

/** Resolve a coupon id or a customer-facing promo code to a Stripe discount. */
async function resolveDiscount(couponId?: string, promoCode?: string) {
  const stripe = getStripe();
  if (promoCode) {
    const found = await stripe.promotionCodes.list({ code: promoCode, active: true, limit: 1 });
    if (!found.data[0]) throw new HttpError(`The promo code "${promoCode}" doesn't exist or is no longer active.`);
    return [{ promotion_code: found.data[0].id }];
  }
  if (couponId) return [{ coupon: couponId }];
  return undefined;
}

/** Newer Stripe API versions need a real Product for recurring and quote
 *  prices (inline product_data was removed there), so create one per line. */
export async function createProducts(names: string[], requestId: string) {
  const stripe = getStripe();
  const ids: string[] = [];
  for (const [index, name] of names.entries()) {
    const product = await stripe.products.create({ name }, { idempotencyKey: `product-${requestId}-${index}` });
    ids.push(product.id);
  }
  return ids;
}

const addInterval = (from: Date, unit: "week" | "month" | "year", count: number) => {
  const d = new Date(from);
  if (unit === "week") d.setDate(d.getDate() + 7 * count);
  if (unit === "month") d.setMonth(d.getMonth() + count);
  if (unit === "year") d.setFullYear(d.getFullYear() + count);
  return d;
};

async function createDraftInvoice(values: InvoiceValues, customerId: string, createdBy: string, days: number | undefined) {
  const stripe = getStripe();
  const discounts = await resolveDiscount(values.couponId, values.promoCode);
  const auto = values.collection === "charge_automatically";

  const params: Stripe.InvoiceCreateParams = {
    customer: customerId,
    currency: values.currency.toLowerCase(),
    collection_method: values.collection,
    auto_advance: false,
    description: values.memo,
    footer: values.footer,
    discounts,
    default_tax_rates: values.taxRateId ? [values.taxRateId] : undefined,
    metadata: { created_by: createdBy },
    pending_invoice_items_behavior: "exclude",
    ...(auto
      ? {}
      : values.dueMode === "date"
        ? { due_date: Math.floor(new Date(values.dueDate as string).getTime() / 1000) }
        : { days_until_due: days }),
  };

  return stripe.invoices.create(params, { idempotencyKey: `invoice-${values.requestId}` });
}

export async function createInvoice(values: InvoiceValues, createdBy: string) {
  const stripe = getStripe();
  const client = await getClient(values.clientId);
  const customerId = await ensureStripeCustomer(client);

  if (values.collection === "charge_automatically") {
    const customer = (await stripe.customers.retrieve(customerId)) as Stripe.Customer;
    const methods = await stripe.paymentMethods.list({ customer: customerId, limit: 1 });
    if (!customer.invoice_settings?.default_payment_method && methods.data.length === 0) {
      throw new HttpError(
        "This client has no saved card to charge. Send them the customer portal link from their client page, or choose “Email invoice” instead.",
      );
    }
  }

  // "On receipt" = due today. Stripe may reject 0 days on some accounts; retry at 1.
  const days = values.dueMode === "receipt" ? 0 : values.dueDays;
  let invoice: Stripe.Invoice;
  try {
    invoice = await createDraftInvoice(values, customerId, createdBy, days);
  } catch (error) {
    if (values.dueMode === "receipt" && (error as { type?: string }).type === "StripeInvalidRequestError") {
      invoice = await createDraftInvoice({ ...values, requestId: crypto.randomUUID() }, customerId, createdBy, 1);
    } else {
      throw error;
    }
  }

  const invoiceId = invoice.id as string;
  for (const [index, item] of values.items.entries()) {
    await stripe.invoiceItems.create(
      {
        customer: customerId,
        invoice: invoiceId,
        currency: values.currency.toLowerCase(),
        description: item.description,
        quantity: item.quantity,
        unit_amount_decimal: Stripe.Decimal.from(toMinor(item.unitAmount, values.currency)),
      },
      { idempotencyKey: `invoice-${values.requestId}-item-${index}` },
    );
  }

  if (values.action === "draft") {
    const draft = await stripe.invoices.retrieve(invoiceId);
    await upsertInvoice(draft);
    return draft;
  }

  const finalized = await stripe.invoices.finalizeInvoice(invoiceId, { auto_advance: values.collection === "charge_automatically" });
  let result = finalized;
  if (values.collection === "send_invoice") {
    result = await stripe.invoices.sendInvoice(invoiceId);
  }
  await upsertInvoice(result);
  return result;
}

/** Stripe leaves a new subscription's first invoice as a draft for about an
 *  hour and may never email it, so finalize and send it straight away. A
 *  failure here must not fail the request: the subscription already exists, and
 *  a retry would create a second one. */
async function sendFirstInvoice(subscription: Stripe.Subscription, auto: boolean) {
  const latest = subscription.latest_invoice;
  if (!latest) return;
  try {
    const stripe = getStripe();
    let invoice = await stripe.invoices.retrieve(typeof latest === "string" ? latest : (latest.id as string));
    if (invoice.total <= 0) return;
    if (invoice.status === "draft") invoice = await stripe.invoices.finalizeInvoice(invoice.id as string);
    if (!auto && invoice.status === "open") invoice = await stripe.invoices.sendInvoice(invoice.id as string);
    await upsertInvoice(invoice);
  } catch (error) {
    console.error("[billing] first subscription invoice not sent:", error);
  }
}

export async function createSubscription(values: SubscriptionValues, createdBy: string) {
  const stripe = getStripe();
  const client = await getClient(values.clientId);
  const customerId = await ensureStripeCustomer(client);
  const currency = values.currency.toLowerCase();
  const discounts = await resolveDiscount(values.couponId, values.promoCode);
  const auto = values.collection === "charge_automatically";

  if (auto) {
    const methods = await stripe.paymentMethods.list({ customer: customerId, limit: 1 });
    const customer = (await stripe.customers.retrieve(customerId)) as Stripe.Customer;
    if (!customer.invoice_settings?.default_payment_method && methods.data.length === 0) {
      throw new HttpError(
        "This client has no saved card to charge. Create a payment link for the plan instead, or choose “Email invoice each cycle”.",
      );
    }
  }

  const start = values.startDate ? new Date(values.startDate) : null;
  const anchorFrom = start ?? new Date();
  const cancelAt = values.cycles ? addInterval(anchorFrom, values.interval, values.cycles * values.intervalCount) : null;

  const productIds = await createProducts(values.items.map((i) => i.description), values.requestId);

  const params: Stripe.SubscriptionCreateParams = {
    customer: customerId,
    collection_method: values.collection,
    description: values.memo,
    discounts,
    default_tax_rates: values.taxRateId ? [values.taxRateId] : undefined,
    metadata: { created_by: createdBy },
    items: values.items.map((item, index) => ({
      quantity: item.quantity,
      price_data: {
        currency,
        unit_amount: toMinor(item.unitAmount, values.currency),
        recurring: { interval: values.interval, interval_count: values.intervalCount },
        product: productIds[index],
      },
    })),
    ...(auto ? {} : { days_until_due: values.dueDays }),
    ...(values.trialDays ? { trial_period_days: values.trialDays } : {}),
    ...(start
      ? { billing_cycle_anchor: Math.floor(start.getTime() / 1000), proration_behavior: "none" as const }
      : {}),
    ...(cancelAt ? { cancel_at: Math.floor(cancelAt.getTime() / 1000) } : {}),
  };

  const subscription = await stripe.subscriptions.create(params, { idempotencyKey: `subscription-${values.requestId}` });
  await upsertSubscription(subscription);
  await sendFirstInvoice(subscription, auto);
  return subscription;
}

/** Rewrites a draft invoice in place: terms, extras and line items. The client
 *  and currency are fixed once a draft exists, so they are left untouched. */
export async function updateDraftInvoice(id: string, values: InvoiceValues) {
  const stripe = getStripe();
  const invoice = await stripe.invoices.retrieve(id);
  if (invoice.parent?.subscription_details) {
    throw new HttpError("This invoice belongs to a recurring payment, so it can't be edited here.");
  }
  if (invoice.status !== "draft") {
    throw new HttpError("Only drafts can still be edited. Use Duplicate to make a changed copy of a sent invoice.");
  }
  const currency = invoice.currency;
  const customerId = typeof invoice.customer === "string" ? invoice.customer : (invoice.customer as Stripe.Customer).id;
  const discounts = await resolveDiscount(values.couponId, values.promoCode);
  const auto = values.collection === "charge_automatically";
  const days = values.dueMode === "receipt" ? 0 : values.dueDays;

  const apply = (daysUntilDue: number | undefined) =>
    stripe.invoices.update(id, {
      collection_method: values.collection,
      description: values.memo ?? "",
      footer: values.footer ?? "",
      default_tax_rates: values.taxRateId ? [values.taxRateId] : "",
      ...(discounts ? { discounts } : {}),
      ...(auto
        ? {}
        : values.dueMode === "date"
          ? { due_date: Math.floor(new Date(values.dueDate as string).getTime() / 1000) }
          : { days_until_due: daysUntilDue }),
    } as Stripe.InvoiceUpdateParams);
  try {
    await apply(days);
  } catch (error) {
    if (values.dueMode === "receipt" && (error as { type?: string }).type === "StripeInvalidRequestError") await apply(1);
    else throw error;
  }

  for await (const item of stripe.invoiceItems.list({ invoice: id, limit: 100 })) {
    await stripe.invoiceItems.del(item.id);
  }
  for (const [index, item] of values.items.entries()) {
    await stripe.invoiceItems.create(
      {
        customer: customerId,
        invoice: id,
        currency,
        description: item.description,
        quantity: item.quantity,
        unit_amount_decimal: Stripe.Decimal.from(toMinor(item.unitAmount, currency.toUpperCase())),
      },
      { idempotencyKey: `invoice-${values.requestId}-edit-${id}-item-${index}` },
    );
  }

  if (values.action === "draft") {
    const draft = await stripe.invoices.retrieve(id);
    await upsertInvoice(draft);
    return draft;
  }
  const finalized = await stripe.invoices.finalizeInvoice(id, { auto_advance: auto });
  const result = auto ? finalized : await stripe.invoices.sendInvoice(id);
  await upsertInvoice(result);
  return result;
}
