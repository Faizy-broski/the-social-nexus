import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { cleanEnv, getStripe } from "@/lib/stripe";
import { claimEvent, releaseEvent, setRefunded, syncCustomer, upsertInvoice, upsertSubscription } from "@/lib/billing/sync";

// Public endpoint (outside /api/admin so proxy.ts doesn't 401 it). Trust comes
// from the signature check, which needs the exact raw body.
export async function POST(request: Request) {
  const secret = cleanEnv(process.env.STRIPE_WEBHOOK_SECRET);
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "Webhook not configured." }, { status: 400 });
  }

  const raw = await request.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(raw, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature." }, { status: 400 });
  }

  try {
    // Dedupe on event id; Stripe retries and may deliver the same event twice.
    if (await claimEvent(event.id, event.type)) return NextResponse.json({ received: true, duplicate: true });

    const stripe = getStripe();
    const type = event.type as string;
    const object = event.data.object as { id: string };

    if (type.startsWith("invoice.") && !type.startsWith("invoice_")) {
      // Re-fetch instead of trusting the payload: events can arrive out of order,
      // and the live object is always the latest truth.
      if (type === "invoice.deleted") {
        // Drafts deleted in Stripe: drop from the cache.
        const { getSupabaseAdmin } = await import("@/lib/supabase/admin");
        await getSupabaseAdmin().from("stripe_invoices").delete().eq("stripe_invoice_id", object.id);
      } else {
        let invoice = await stripe.invoices.retrieve(object.id);
        // Email each renewal ourselves rather than relying on a Stripe setting.
        if (
          type === "invoice.finalized" &&
          invoice.billing_reason === "subscription_cycle" &&
          invoice.collection_method === "send_invoice" &&
          invoice.status === "open"
        ) {
          invoice = await stripe.invoices.sendInvoice(object.id);
        }
        await upsertInvoice(invoice);
      }
    } else if (type.startsWith("customer.subscription.")) {
      await upsertSubscription(await stripe.subscriptions.retrieve(object.id));
    } else if (type === "customer.updated") {
      await syncCustomer(event.data.object as Stripe.Customer);
    } else if (type === "charge.refunded") {
      const charge = event.data.object as Stripe.Charge;
      const payments = await stripe.invoicePayments.list({
        payment: { type: "payment_intent", payment_intent: String(charge.payment_intent) },
        limit: 1,
      });
      const invoiceId = payments.data[0]?.invoice;
      if (invoiceId) await setRefunded(typeof invoiceId === "string" ? invoiceId : invoiceId.id, charge.amount_refunded);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("[stripe/webhook] handler failed:", event.type, error);
    // Release the claim so Stripe's retry reprocesses this event.
    await releaseEvent(event.id).catch(() => undefined);
    return NextResponse.json({ error: "Handler failed." }, { status: 500 });
  }
}
