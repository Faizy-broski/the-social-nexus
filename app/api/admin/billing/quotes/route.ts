import { NextResponse } from "next/server";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { quoteSchema } from "@/lib/validations/billing";
import { getStripe } from "@/lib/stripe";
import { toMinor } from "@/lib/billing/money";
import { createProducts, ensureStripeCustomer, getClient } from "@/lib/billing/service";

export async function POST(request: Request) {
  return withAdmin(async () => {
    const parsed = quoteSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError(parsed.error.issues[0]?.message ?? "Invalid data.");
    const v = parsed.data;
    const stripe = getStripe();
    const customer = await ensureStripeCustomer(await getClient(v.clientId));
    const productIds = await createProducts(v.items.map((i) => i.description), v.requestId);
    const quote = await stripe.quotes.create(
      {
        customer,
        description: v.memo,
        expires_at: Math.floor(Date.now() / 1000) + v.validDays * 86400,
        line_items: v.items.map((item, index) => ({
          quantity: item.quantity,
          price_data: {
            currency: v.currency.toLowerCase(),
            unit_amount: toMinor(item.unitAmount, v.currency),
            product: productIds[index],
          },
        })),
        metadata: { created_by: "Admin" },
      },
      { idempotencyKey: `quote-${v.requestId}` },
    );
    // Finalize straight away so it's ready to accept; drafts add a step for no benefit.
    const final = await stripe.quotes.finalizeQuote(quote.id);
    return NextResponse.json({ item: { id: final.id, number: final.number, status: final.status } }, { status: 201 });
  }, "quotes");
}
