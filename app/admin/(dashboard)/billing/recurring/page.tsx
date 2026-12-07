import { getSupabaseAdmin } from "@/lib/supabase/admin";
import type { SubscriptionRowDb } from "@/lib/billing/queries";
import { SupabaseErrorBanner } from "@/components/admin/SupabaseErrorBanner";
import { RecurringManager } from "./RecurringManager";

export const metadata = { title: "Recurring payments" };

export default async function RecurringPage() {
  let items: SubscriptionRowDb[] = [];
  let failed = false;
  try {
    const { data, error } = await getSupabaseAdmin()
      .from("stripe_subscriptions")
      .select("*, billing_clients(name, email)")
      .order("stripe_created_at", { ascending: false })
      .limit(300);
    if (error) throw error;
    items = (data ?? []) as unknown as SubscriptionRowDb[];
  } catch (error) {
    console.error("[admin/billing/recurring] load failed:", error);
    failed = true;
  }
  return (
    <div>
      {failed && <SupabaseErrorBanner />}
      <RecurringManager items={items} />
    </div>
  );
}
