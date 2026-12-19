import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { InvoiceRowDb, SubscriptionRowDb } from "@/lib/billing/queries";
import { SupabaseErrorBanner } from "@/components/admin/SupabaseErrorBanner";
import { RecurringManager } from "./RecurringManager";

export const metadata = { title: "Recurring payments" };

export default async function RecurringPage() {
  let items: SubscriptionRowDb[] = [];
  let invoices: InvoiceRowDb[] = [];
  let failed = false;
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("stripe_subscriptions")
      .select("*, billing_clients(name, email)")
      .order("stripe_created_at", { ascending: false })
      .limit(300);
    if (error) throw error;
    items = (data ?? []) as unknown as SubscriptionRowDb[];
    const billed = await getSupabaseAdmin()
      .from("stripe_invoices")
      .select("*")
      .not("stripe_subscription_id", "is", null)
      .order("stripe_created_at", { ascending: false })
      .limit(1000);
    if (billed.error) throw billed.error;
    invoices = (billed.data ?? []) as unknown as InvoiceRowDb[];
  } catch (error) {
    console.error("[admin/billing/recurring] load failed:", error);
    failed = true;
  }
  return (
    <div>
      {failed && <SupabaseErrorBanner />}
      <RecurringManager items={items} invoices={invoices} />
    </div>
  );
}
