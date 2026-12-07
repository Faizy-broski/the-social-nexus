import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { getStripe, isStripeConfigured } from "@/lib/stripe";
import type { BillingClientRow } from "@/lib/billing/service";

export type ComposerClient = Pick<BillingClientRow, "id" | "name" | "email" | "company" | "default_currency"> & { source: "client" };
export type ComposerLead = { id: string; name: string; email: string; company: string | null };
export type ComposerPreset = { id: string; name: string; description: string; amount: number; currency: string };
export type ComposerCoupon = { id: string; name: string; label: string };
export type ComposerTaxRate = { id: string; name: string; percentage: number; inclusive: boolean };

export type ComposerData = {
  clients: ComposerClient[];
  leads: ComposerLead[];
  presets: ComposerPreset[];
  coupons: ComposerCoupon[];
  taxRates: ComposerTaxRate[];
};

/** Everything the New invoice / Recurring / Quote form needs, loaded once on the
 *  server. Each source fails soft so a Stripe or Supabase hiccup never blocks
 *  the page: the form just shows fewer suggestions. */
export async function loadComposerData(): Promise<ComposerData> {
  const empty: ComposerData = { clients: [], leads: [], presets: [], coupons: [], taxRates: [] };
  try {
    const supabase = getSupabaseAdmin();
    const [clients, leads, catalog, plans] = await Promise.all([
      supabase.from("billing_clients").select("id, name, email, company, default_currency").order("name"),
      supabase.from("leads").select("id, name, email, company").order("created_at", { ascending: false }).limit(300),
      supabase.from("billing_catalog").select("*").order("sort_order"),
      supabase.from("pricing_plans").select("id, name, tagline, price, currency").eq("published", true).not("price", "is", null),
    ]);

    const clientRows = (clients.data ?? []).map((c) => ({ ...c, source: "client" as const }));
    const clientEmails = new Set(clientRows.map((c) => c.email.toLowerCase()));
    empty.clients = clientRows;
    empty.leads = (leads.data ?? []).filter((l) => !clientEmails.has(l.email.toLowerCase()));
    empty.presets = [
      ...(catalog.data ?? []).map((c) => ({
        id: `catalog-${c.id}`,
        name: c.name,
        description: c.description ?? c.name,
        amount: c.unit_amount / 100,
        currency: c.currency,
      })),
      // Marketing packages double as ready-made line items.
      ...(plans.data ?? []).map((p) => ({
        id: `plan-${p.id}`,
        name: p.name,
        description: p.tagline ? `${p.name}: ${p.tagline}` : p.name,
        amount: Number(p.price),
        currency: p.currency,
      })),
    ];
  } catch {
    // Supabase unavailable; return what we have.
  }

  if (isStripeConfigured()) {
    try {
      const stripe = getStripe();
      const [coupons, rates] = await Promise.all([
        stripe.coupons.list({ limit: 50 }),
        stripe.taxRates.list({ active: true, limit: 50 }),
      ]);
      empty.coupons = coupons.data
        .filter((c) => c.valid)
        .map((c) => ({
          id: c.id,
          name: c.name ?? c.id,
          label: c.percent_off ? `${c.percent_off}% off` : `${((c.amount_off ?? 0) / 100).toFixed(2)} ${c.currency?.toUpperCase()} off`,
        }));
      empty.taxRates = rates.data.map((r) => ({ id: r.id, name: r.display_name, percentage: r.percentage, inclusive: r.inclusive }));
    } catch (error) {
      console.error("[admin/billing] could not load coupons/tax rates:", error);
    }
  }
  return empty;
}
