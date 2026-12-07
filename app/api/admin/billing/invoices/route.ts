import { NextResponse } from "next/server";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { invoiceSchema } from "@/lib/validations/billing";
import { createInvoice } from "@/lib/billing/service";

export async function POST(request: Request) {
  return withAdmin(async () => {
    const parsed = invoiceSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError(parsed.error.issues[0]?.message ?? "Invalid data.");
    const invoice = await createInvoice(parsed.data, "Admin");
    return NextResponse.json(
      { item: { id: invoice.id, number: invoice.number, status: invoice.status, url: invoice.hosted_invoice_url } },
      { status: 201 },
    );
  }, "invoices");
}
