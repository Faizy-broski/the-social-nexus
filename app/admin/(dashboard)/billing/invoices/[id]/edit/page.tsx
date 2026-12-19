import { notFound } from "next/navigation";
import { getStripe } from "@/lib/stripe";
import { fromMinor } from "@/lib/billing/money";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { loadComposerData } from "@/lib/billing/composer-data";
import { DocumentComposer, type EditDraft } from "../../../DocumentComposer";

export const metadata = { title: "Edit draft invoice" };

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const stripe = getStripe();
  const invoice = await stripe.invoices.retrieve(id).catch(() => null);
  if (!invoice || invoice.status !== "draft" || invoice.parent?.subscription_details) notFound();

  const currency = invoice.currency.toUpperCase();
  const items: EditDraft["items"] = [];
  for await (const item of stripe.invoiceItems.list({ invoice: id, limit: 100 })) {
    const quantity = item.quantity && item.quantity > 0 ? item.quantity : 1;
    items.push({ description: item.description ?? "", quantity, unitAmount: fromMinor(item.amount, currency) / quantity });
  }

  const customerId = typeof invoice.customer === "string" ? invoice.customer : invoice.customer?.id;
  const [data, clientRow] = await Promise.all([
    loadComposerData(),
    getSupabaseAdmin().from("billing_clients").select("id").eq("stripe_customer_id", customerId ?? "").maybeSingle(),
  ]);

  const daysUntilDue = (invoice as { days_until_due?: number | null }).days_until_due ?? null;
  const taxRate = invoice.default_tax_rates?.[0];
  const edit: EditDraft = {
    invoiceId: id,
    currency,
    collection: invoice.collection_method === "charge_automatically" ? "charge_automatically" : "send_invoice",
    dueMode: invoice.due_date ? "date" : daysUntilDue === 0 ? "receipt" : "days",
    dueDays: daysUntilDue && daysUntilDue > 0 ? daysUntilDue : 14,
    dueDate: invoice.due_date ? new Date(invoice.due_date * 1000).toISOString().slice(0, 10) : "",
    items,
    memo: invoice.description ?? "",
    footer: invoice.footer ?? "",
    taxRateId: typeof taxRate === "string" ? taxRate : (taxRate?.id ?? ""),
  };

  return <DocumentComposer mode="invoice" data={data} initialClientId={clientRow.data?.id} edit={edit} />;
}
