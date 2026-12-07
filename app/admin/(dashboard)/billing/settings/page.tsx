import { getStripe, isStripeConfigured, isStripeTestMode } from "@/lib/stripe";
import { SettingsPanel, type CouponItem, type TaxItem } from "./SettingsPanel";

export const metadata = { title: "Billing settings" };

export default async function BillingSettingsPage() {
  let coupons: CouponItem[] = [];
  let taxRates: TaxItem[] = [];
  let webhookOk = false;
  let loadError: string | null = null;

  if (isStripeConfigured()) {
    try {
      const stripe = getStripe();
      const [c, p, t] = await Promise.all([
        stripe.coupons.list({ limit: 50 }),
        stripe.promotionCodes.list({ limit: 100, active: true }),
        stripe.taxRates.list({ active: true, limit: 50 }),
      ]);
      coupons = c.data
        .filter((x) => x.valid)
        .map((x) => ({
          id: x.id,
          name: x.name ?? x.id,
          label: x.percent_off ? `${x.percent_off}% off` : `${((x.amount_off ?? 0) / 100).toFixed(2)} ${(x.currency ?? "").toUpperCase()} off`,
          duration: x.duration === "repeating" ? `for ${x.duration_in_months} months` : x.duration === "forever" ? "forever" : "once",
          codes: p.data
            .filter((promo) => promo.promotion?.type === "coupon" && (typeof promo.promotion.coupon === "string" ? promo.promotion.coupon : promo.promotion.coupon?.id) === x.id)
            .map((promo) => promo.code),
        }));
      taxRates = t.data.map((r) => ({ id: r.id, name: r.display_name, percentage: r.percentage, inclusive: r.inclusive }));
    } catch (error) {
      console.error("[admin/billing/settings] load failed:", error);
      loadError = "Couldn't load from Stripe. Check that the API key has the right permissions.";
    }
  }
  webhookOk = Boolean(process.env.STRIPE_WEBHOOK_SECRET);

  return (
    <SettingsPanel
      configured={isStripeConfigured()}
      testMode={isStripeTestMode()}
      webhookOk={webhookOk}
      coupons={coupons}
      taxRates={taxRates}
      loadError={loadError}
    />
  );
}
