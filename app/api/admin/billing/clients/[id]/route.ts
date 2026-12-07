import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { clientSchema } from "@/lib/validations/billing";
import { getClient } from "@/lib/billing/service";
import { getStripe, isStripeConfigured } from "@/lib/stripe";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAdmin(async () => {
    const { id } = await params;
    const parsed = clientSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError(parsed.error.issues[0]?.message ?? "Invalid data.");
    const v = parsed.data;
    const client = await getClient(id);
    const { data, error } = await getSupabaseAdmin()
      .from("billing_clients")
      .update({
        name: v.name,
        email: v.email,
        company: v.company ?? null,
        phone: v.phone ?? null,
        default_currency: v.defaultCurrency,
        notes: v.notes ?? null,
      })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    if (client.stripe_customer_id && isStripeConfigured()) {
      await getStripe().customers.update(client.stripe_customer_id, {
        name: v.company ? `${v.name} (${v.company})` : v.name,
        email: v.email,
        phone: v.phone,
      });
    }
    return NextResponse.json({ item: data });
  }, "clients/[id]");
}
