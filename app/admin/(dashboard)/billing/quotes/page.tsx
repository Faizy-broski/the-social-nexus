import { getStripe, isStripeConfigured } from "@/lib/stripe";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { QuotesManager, type QuoteRow } from "./QuotesManager";

export const metadata = { title: "Quotes" };

export default async function QuotesPage() {
  let items: QuoteRow[] = [];
  let error: string | null = null;
  if (!isStripeConfigured()) {
    error = "Connect Stripe to see quotes.";
  } else {
    try {
      const quotes = await getStripe().quotes.list({ limit: 50 });
      const { data: clients } = await getSupabaseAdmin().from("billing_clients").select("name, stripe_customer_id");
      const names = new Map((clients ?? []).map((c) => [c.stripe_customer_id, c.name]));
      items = quotes.data.map((q) => {
        const customer = typeof q.customer === "string" ? q.customer : (q.customer?.id ?? null);
        return {
          id: q.id,
          number: q.number,
          status: q.status,
          client: (customer && names.get(customer)) || "Client",
          total: q.amount_total,
          currency: q.currency ?? "gbp",
          expiresAt: q.expires_at ? new Date(q.expires_at * 1000).toISOString() : null,
          invoiceId: typeof q.invoice === "string" ? q.invoice : (q.invoice?.id ?? null),
        };
      });
    } catch (e) {
      console.error("[admin/billing/quotes] load failed:", e);
      error = "Couldn't load quotes from Stripe.";
    }
  }
  return <QuotesManager items={items} error={error} />;
}
