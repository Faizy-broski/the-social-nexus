import { NextResponse } from "next/server";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { quoteActionSchema } from "@/lib/validations/billing";
import { getStripe } from "@/lib/stripe";
import { upsertInvoice } from "@/lib/billing/sync";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAdmin(async () => {
    const { id } = await params;
    const parsed = quoteActionSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError("Unknown action.");
    const stripe = getStripe();

    if (parsed.data.action === "cancel") {
      await stripe.quotes.cancel(id);
    } else {
      // Accepting turns the quote into an invoice (or subscription) automatically.
      const quote = await stripe.quotes.accept(id);
      const invoice = typeof quote.invoice === "string" ? quote.invoice : quote.invoice?.id;
      if (invoice) await upsertInvoice(await stripe.invoices.retrieve(invoice));
    }
    return NextResponse.json({ ok: true });
  }, "quotes/[id]");
}
