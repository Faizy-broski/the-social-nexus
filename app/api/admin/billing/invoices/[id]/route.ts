import { NextResponse } from "next/server";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { invoiceSchema, refundSchema } from "@/lib/validations/billing";
import { updateDraftInvoice } from "@/lib/billing/service";
import { getStripe } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { upsertInvoice, setRefunded } from "@/lib/billing/sync";
import { toMinor } from "@/lib/billing/money";

const ACTIONS = ["finalize", "send", "remind", "void", "pay-offline", "write-off", "refund", "duplicate", "delete"] as const;
type Action = (typeof ACTIONS)[number];

/** One endpoint for every invoice action: POST { action, ...options }. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAdmin(async () => {
    const { id } = await params;
    const body = (await readJson(request)) as { action?: Action; amount?: number } | null;
    const action = body?.action;
    if (!action || !ACTIONS.includes(action)) throw new HttpError("Unknown action.");
    const stripe = getStripe();

    switch (action) {
      case "finalize": {
        await upsertInvoice(await stripe.invoices.finalizeInvoice(id));
        break;
      }
      case "send":
      case "remind": {
        // A draft has to be finalized before Stripe can email it.
        let invoice = await stripe.invoices.retrieve(id);
        if (invoice.status === "draft") invoice = await stripe.invoices.finalizeInvoice(id);
        if (invoice.status !== "open") throw new HttpError("Only unpaid invoices can be sent.");
        await upsertInvoice(await stripe.invoices.sendInvoice(id));
        break;
      }
      case "void": {
        await upsertInvoice(await stripe.invoices.voidInvoice(id));
        break;
      }
      case "write-off": {
        await upsertInvoice(await stripe.invoices.markUncollectible(id));
        break;
      }
      case "pay-offline": {
        // Paid by bank transfer / cash: mark settled without charging anything.
        await upsertInvoice(await stripe.invoices.pay(id, { paid_out_of_band: true }));
        break;
      }
      case "delete": {
        const invoice = await stripe.invoices.retrieve(id);
        if (invoice.status !== "draft") throw new HttpError("Only drafts can be deleted. Void the invoice instead.");
        await stripe.invoices.del(id);
        await getSupabaseAdmin().from("stripe_invoices").delete().eq("stripe_invoice_id", id);
        break;
      }
      case "refund": {
        const parsed = refundSchema.safeParse({ amount: body?.amount });
        if (!parsed.success) throw new HttpError("Enter a valid refund amount.");
        const invoice = await stripe.invoices.retrieve(id);
        const payments = await stripe.invoicePayments.list({ invoice: id, limit: 10 });
        const card = payments.data.find((p) => p.status === "paid" && p.payment.type === "payment_intent");
        const intent = card?.payment.payment_intent;
        if (!intent) {
          throw new HttpError("This invoice wasn't paid by card through Stripe (for example it was marked paid offline), so it can't be refunded here.");
        }
        const refund = await stripe.refunds.create({
          payment_intent: typeof intent === "string" ? intent : intent.id,
          amount: parsed.data.amount ? toMinor(parsed.data.amount, invoice.currency) : undefined,
        });
        const { data } = await getSupabaseAdmin().from("stripe_payments").select("amount_refunded").eq("stripe_invoice_id", id).maybeSingle();
        await setRefunded(id, (data?.amount_refunded ?? 0) + refund.amount);
        break;
      }
      case "duplicate": {
        const source = await stripe.invoices.retrieve(id, { expand: ["lines"] });
        const customer = typeof source.customer === "string" ? source.customer : source.customer?.id;
        if (!customer) throw new HttpError("That invoice has no client.");
        const draft = await stripe.invoices.create({
          customer,
          currency: source.currency,
          collection_method: source.collection_method,
          days_until_due: source.collection_method === "send_invoice" ? 14 : undefined,
          description: source.description ?? undefined,
          footer: source.footer ?? undefined,
          auto_advance: false,
          pending_invoice_items_behavior: "exclude",
          metadata: { created_by: "Admin" },
        });
        for (const line of source.lines.data) {
          await stripe.invoiceItems.create({
            customer,
            invoice: draft.id as string,
            currency: source.currency,
            description: line.description ?? "Item",
            amount: line.amount,
          });
        }
        await upsertInvoice(await stripe.invoices.retrieve(draft.id as string));
        return NextResponse.json({ ok: true, id: draft.id });
      }
    }

    return NextResponse.json({ ok: true });
  }, "invoices/[id]");
}

/** Edit a draft invoice (terms, extras, line items), optionally sending it. */
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAdmin(async () => {
    const { id } = await params;
    const parsed = invoiceSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError(parsed.error.issues[0]?.message ?? "Please check the form.");
    const invoice = await updateDraftInvoice(id, parsed.data);
    return NextResponse.json({ item: { id: invoice.id, status: invoice.status, url: invoice.hosted_invoice_url } });
  }, "invoices/[id]/edit");
}
