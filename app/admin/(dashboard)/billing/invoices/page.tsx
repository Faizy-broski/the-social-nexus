import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { InvoiceRowDb } from "@/lib/billing/queries";
import { SupabaseErrorBanner } from "@/components/admin/SupabaseErrorBanner";
import { InvoicesManager } from "./InvoicesManager";

export const metadata = { title: "Invoices" };

async function getInvoices(): Promise<{ items: InvoiceRowDb[]; error: boolean }> {
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("stripe_invoices")
      .select("*, billing_clients(name, email)")
      .order("stripe_created_at", { ascending: false })
      .limit(500);
    if (error) {
      console.error("[admin/billing/invoices] load failed:", error);
      return { items: [], error: true };
    }
    return { items: (data ?? []) as unknown as InvoiceRowDb[], error: false };
  } catch (error) {
    console.error("[admin/billing/invoices] Supabase not configured:", error);
    return { items: [], error: true };
  }
}

export default async function InvoicesPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const [{ items, error }, params] = await Promise.all([getInvoices(), searchParams]);
  return (
    <div>
      {error && <SupabaseErrorBanner />}
      <InvoicesManager items={items} initialTab={params.tab} />
    </div>
  );
}
