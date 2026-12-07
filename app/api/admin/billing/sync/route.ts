import { NextResponse } from "next/server";
import { withAdmin } from "@/lib/billing/api";
import { getStripe } from "@/lib/stripe";
import { upsertInvoice, upsertSubscription } from "@/lib/billing/sync";
import { getSupabaseAdmin } from "@/lib/supabase/admin";

/** Pull recent Stripe data into the cache: first-time import of existing
 *  invoices, or a manual repair if a webhook was ever missed. */
export async function POST() {
  return withAdmin(async () => {
    const stripe = getStripe();
    const supabase = getSupabaseAdmin();
    let invoices = 0;
    let subscriptions = 0;

    // Customers first, so cached invoices link to local clients where one exists.
    for await (const customer of stripe.customers.list({ limit: 100 })) {
      if (!customer.email) continue;
      const { data: existing } = await supabase.from("billing_clients").select("id").eq("stripe_customer_id", customer.id).maybeSingle();
      if (existing) continue;
      const { data: byEmail } = await supabase.from("billing_clients").select("id").ilike("email", customer.email).maybeSingle();
      if (byEmail) {
        await supabase.from("billing_clients").update({ stripe_customer_id: customer.id }).eq("id", byEmail.id);
      } else {
        await supabase.from("billing_clients").insert({
          name: customer.name ?? customer.email,
          email: customer.email,
          phone: customer.phone,
          stripe_customer_id: customer.id,
        });
      }
    }

    for await (const invoice of stripe.invoices.list({ limit: 100 })) {
      await upsertInvoice(invoice);
      if (++invoices >= 500) break;
    }
    for await (const sub of stripe.subscriptions.list({ limit: 100, status: "all" })) {
      await upsertSubscription(sub);
      if (++subscriptions >= 500) break;
    }
    return NextResponse.json({ ok: true, invoices, subscriptions });
  }, "sync");
}
