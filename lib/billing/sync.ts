import "server-only";
import type Stripe from "stripe";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/** Stripe -> Supabase read-cache writers. Every function is an idempotent upsert
 *  keyed on the Stripe id, so webhook retries, out-of-order delivery and the
 *  manual "Refresh" action can all call them freely. */

const iso = (seconds: number | null | undefined) => (seconds ? new Date(seconds * 1000).toISOString() : null);
const idOf = (ref: string | { id: string } | null | undefined) => (typeof ref === "string" ? ref : (ref?.id ?? null));

async function clientIdFor(customerId: string | null) {
  if (!customerId) return null;
  const supabase = getSupabaseAdmin();
  const { data } = await supabase.from("billing_clients").select("id").eq("stripe_customer_id", customerId).maybeSingle();
  return data?.id ?? null;
}

export async function upsertInvoice(invoice: Stripe.Invoice) {
  if (!invoice.id) return;
  const supabase = getSupabaseAdmin();
  const customerId = idOf(invoice.customer);
  const subscription = invoice.parent?.subscription_details?.subscription;
  const tax = (invoice.total_taxes ?? []).reduce((sum, t) => sum + t.amount, 0);
  const discount = (invoice.total_discount_amounts ?? []).reduce((sum, d) => sum + d.amount, 0);

  const { error } = await supabase.from("stripe_invoices").upsert(
    {
      stripe_invoice_id: invoice.id,
      stripe_customer_id: customerId,
      client_id: await clientIdFor(customerId),
      number: invoice.number,
      status: invoice.status ?? "draft",
      currency: invoice.currency,
      subtotal: invoice.subtotal,
      tax,
      discount,
      total: invoice.total,
      amount_due: invoice.amount_due,
      amount_paid: invoice.amount_paid,
      amount_remaining: invoice.amount_remaining,
      collection_method: invoice.collection_method,
      due_date: iso(invoice.due_date),
      paid_at: iso(invoice.status_transitions?.paid_at),
      hosted_invoice_url: invoice.hosted_invoice_url ?? null,
      invoice_pdf: invoice.invoice_pdf ?? null,
      stripe_subscription_id: idOf(subscription),
      description: invoice.description ?? invoice.lines?.data?.[0]?.description ?? null,
      created_by: invoice.metadata?.created_by ?? null,
      stripe_created_at: iso(invoice.created),
    },
    { onConflict: "stripe_invoice_id" },
  );
  if (error) throw error;

  if (invoice.status === "paid") await recordInvoicePayment(invoice);
}

/** One payment row per paid invoice (keyed on the invoice id), which also covers
 *  invoices marked paid outside Stripe. Refund totals are patched separately. */
async function recordInvoicePayment(invoice: Stripe.Invoice) {
  if (!invoice.id) return;
  const supabase = getSupabaseAdmin();
  const customerId = idOf(invoice.customer);
  const { error } = await supabase.from("stripe_payments").upsert(
    {
      stripe_payment_id: invoice.id,
      stripe_invoice_id: invoice.id,
      stripe_customer_id: customerId,
      client_id: await clientIdFor(customerId),
      amount: invoice.amount_paid,
      currency: invoice.currency,
      status: "succeeded",
      receipt_url: invoice.hosted_invoice_url ?? null,
      paid_at: iso(invoice.status_transitions?.paid_at) ?? new Date().toISOString(),
    },
    { onConflict: "stripe_payment_id", ignoreDuplicates: false },
  );
  if (error) throw error;
}

export async function setRefunded(invoiceId: string, refunded: number) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("stripe_payments")
    .update({ amount_refunded: refunded })
    .eq("stripe_invoice_id", invoiceId);
  if (error) throw error;
}

export async function upsertSubscription(sub: Stripe.Subscription) {
  const supabase = getSupabaseAdmin();
  const customerId = idOf(sub.customer);
  const items = sub.items?.data ?? [];
  const amount = items.reduce((sum, item) => sum + (item.price?.unit_amount ?? 0) * (item.quantity ?? 1), 0);
  const recurring = items[0]?.price?.recurring;
  const periodEnd = items.length ? Math.min(...items.map((item) => item.current_period_end)) : null;

  const { error } = await supabase.from("stripe_subscriptions").upsert(
    {
      stripe_subscription_id: sub.id,
      stripe_customer_id: customerId,
      client_id: await clientIdFor(customerId),
      status: sub.status,
      description: sub.description ?? items[0]?.price?.nickname ?? null,
      currency: sub.currency,
      amount,
      interval: recurring?.interval ?? "month",
      interval_count: recurring?.interval_count ?? 1,
      collection_method: sub.collection_method,
      current_period_end: iso(periodEnd),
      cancel_at_period_end: sub.cancel_at_period_end,
      paused: sub.pause_collection !== null,
      stripe_created_at: iso(sub.created),
    },
    { onConflict: "stripe_subscription_id" },
  );
  if (error) throw error;
}

export async function syncCustomer(customer: Stripe.Customer | Stripe.DeletedCustomer) {
  if ("deleted" in customer && customer.deleted) return;
  const c = customer as Stripe.Customer;
  const supabase = getSupabaseAdmin();
  const { error } = await supabase
    .from("billing_clients")
    .update({ name: c.name ?? undefined, email: c.email ?? undefined, phone: c.phone ?? undefined })
    .eq("stripe_customer_id", c.id);
  if (error) throw error;
}

/** Returns true if this event id was already processed (and records it if not). */
export async function claimEvent(eventId: string, type: string) {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from("stripe_events").insert({ event_id: eventId, type });
  if (!error) return false;
  if (error.code === "23505") return true; // unique violation = already handled
  throw error;
}

export async function releaseEvent(eventId: string) {
  await getSupabaseAdmin().from("stripe_events").delete().eq("event_id", eventId);
}
