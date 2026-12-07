import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { clientSchema } from "@/lib/validations/billing";
import { ensureStripeCustomer, type BillingClientRow } from "@/lib/billing/service";
import { isStripeConfigured } from "@/lib/stripe";

export async function GET() {
  return withAdmin(async () => {
    const { data, error } = await getSupabaseAdmin()
      .from("billing_clients")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ items: data });
  }, "clients");
}

export async function POST(request: Request) {
  return withAdmin(async () => {
    const parsed = clientSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError(parsed.error.issues[0]?.message ?? "Invalid data.");
    const v = parsed.data;
    const supabase = getSupabaseAdmin();

    // Same email twice = same client; saves agents from creating duplicates.
    const { data: existing } = await supabase
      .from("billing_clients")
      .select("*")
      .ilike("email", v.email)
      .maybeSingle();
    if (existing) return NextResponse.json({ item: existing, existing: true });

    const { data, error } = await supabase
      .from("billing_clients")
      .insert({
        name: v.name,
        email: v.email,
        company: v.company ?? null,
        phone: v.phone ?? null,
        lead_id: v.leadId ?? null,
        default_currency: v.defaultCurrency,
        notes: v.notes ?? null,
      })
      .select()
      .single();
    if (error) throw error;

    // Create the Stripe customer now so problems surface while the agent is here.
    if (isStripeConfigured()) await ensureStripeCustomer(data as BillingClientRow);
    const { data: fresh } = await supabase.from("billing_clients").select("*").eq("id", data.id).single();
    return NextResponse.json({ item: fresh ?? data }, { status: 201 });
  }, "clients");
}
