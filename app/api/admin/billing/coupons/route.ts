import { NextResponse } from "next/server";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { couponSchema } from "@/lib/validations/billing";
import { getStripe } from "@/lib/stripe";
import { toMinor } from "@/lib/billing/money";

export async function GET() {
  return withAdmin(async () => {
    const stripe = getStripe();
    const [coupons, codes] = await Promise.all([
      stripe.coupons.list({ limit: 50 }),
      stripe.promotionCodes.list({ limit: 100, active: true }),
    ]);
    const items = coupons.data
      .filter((c) => c.valid)
      .map((c) => ({
        id: c.id,
        name: c.name ?? c.id,
        percentOff: c.percent_off,
        amountOff: c.amount_off,
        currency: c.currency,
        duration: c.duration,
        months: c.duration_in_months,
        codes: codes.data
          .filter((p) => {
            const promo = p.promotion;
            const id = promo?.type === "coupon" ? (typeof promo.coupon === "string" ? promo.coupon : promo.coupon?.id) : null;
            return id === c.id;
          })
          .map((p) => p.code),
      }));
    return NextResponse.json({ items });
  }, "coupons");
}

export async function POST(request: Request) {
  return withAdmin(async () => {
    const parsed = couponSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError(parsed.error.issues[0]?.message ?? "Invalid data.");
    const v = parsed.data;
    const stripe = getStripe();
    const coupon = await stripe.coupons.create({
      name: v.name,
      duration: v.duration,
      duration_in_months: v.duration === "repeating" ? v.months : undefined,
      ...(v.kind === "percent"
        ? { percent_off: v.percentOff }
        : { amount_off: toMinor(v.amountOff as number, v.currency as string), currency: (v.currency as string).toLowerCase() }),
    });
    if (v.code) {
      await stripe.promotionCodes.create({ promotion: { type: "coupon", coupon: coupon.id }, code: v.code });
    }
    return NextResponse.json({ item: { id: coupon.id } }, { status: 201 });
  }, "coupons");
}
