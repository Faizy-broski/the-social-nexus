import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { SupabaseErrorBanner } from "@/components/admin/SupabaseErrorBanner";
import type { BillingClientRow } from "@/lib/billing/service";
import { ClientsManager, type ClientWithTotals } from "./ClientsManager";

export const metadata = { title: "Billing clients" };

export default async function ClientsPage() {
  let items: ClientWithTotals[] = [];
  let failed = false;
  try {
    const supabase = getSupabaseAdmin();
    const [clients, invoices] = await Promise.all([
      supabase.from("billing_clients").select("*").order("created_at", { ascending: false }),
      supabase.from("stripe_invoices").select("client_id, status, currency, amount_paid, amount_remaining"),
    ]);
    if (clients.error) throw clients.error;
    const totals = new Map<string, { paid: Record<string, number>; owed: Record<string, number>; count: number }>();
    for (const inv of invoices.data ?? []) {
      if (!inv.client_id) continue;
      const t = totals.get(inv.client_id) ?? { paid: {}, owed: {}, count: 0 };
      t.count += 1;
      t.paid[inv.currency] = (t.paid[inv.currency] ?? 0) + inv.amount_paid;
      if (inv.status === "open") t.owed[inv.currency] = (t.owed[inv.currency] ?? 0) + inv.amount_remaining;
      totals.set(inv.client_id, t);
    }
    items = (clients.data as BillingClientRow[]).map((c) => ({ ...c, totals: totals.get(c.id) ?? { paid: {}, owed: {}, count: 0 } }));
  } catch (error) {
    console.error("[admin/billing/clients] load failed:", error);
    failed = true;
  }
  return (
    <div>
      {failed && <SupabaseErrorBanner />}
      <ClientsManager items={items} />
    </div>
  );
}
