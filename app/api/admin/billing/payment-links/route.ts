import { NextResponse } from "next/server";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { paymentLinkSchema } from "@/lib/validations/billing";
import { getStripe } from "@/lib/stripe";
import { toMinor } from "@/lib/billing/money";

/** A shareable "pay this amount" page. With a recurring interval it becomes a
 *  subscription sign-up that also saves the client's card for later charges. */
export async function POST(request: Request) {
  return withAdmin(async () => {
    const parsed = paymentLinkSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError(parsed.error.issues[0]?.message ?? "Invalid data.");
    const v = parsed.data;
    const link = await getStripe().paymentLinks.create({
      line_items: v.items.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: v.currency.toLowerCase(),
          unit_amount: toMinor(item.unitAmount, v.currency),
          product_data: { name: item.description },
          ...(v.recurringInterval ? { recurring: { interval: v.recurringInterval } } : {}),
        },
      })),
    });
    return NextResponse.json({ item: { id: link.id, url: link.url } }, { status: 201 });
  }, "payment-links");
}
