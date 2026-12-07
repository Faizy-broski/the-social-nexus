import { NextResponse } from "next/server";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { taxRateSchema } from "@/lib/validations/billing";
import { getStripe } from "@/lib/stripe";

export async function GET() {
  return withAdmin(async () => {
    const rates = await getStripe().taxRates.list({ active: true, limit: 50 });
    return NextResponse.json({
      items: rates.data.map((r) => ({ id: r.id, name: r.display_name, percentage: r.percentage, inclusive: r.inclusive })),
    });
  }, "tax-rates");
}

export async function POST(request: Request) {
  return withAdmin(async () => {
    const parsed = taxRateSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError(parsed.error.issues[0]?.message ?? "Invalid data.");
    const rate = await getStripe().taxRates.create({
      display_name: parsed.data.displayName,
      percentage: parsed.data.percentage,
      inclusive: parsed.data.inclusive,
    });
    return NextResponse.json({ item: { id: rate.id } }, { status: 201 });
  }, "tax-rates");
}
