import "server-only";
import { getSupabaseAdmin } from "@/lib/supabase/admin";
import { formatMoney } from "@/lib/billing/money";

export type InvoiceRowDb = {
  id: string;
  stripe_invoice_id: string;
  stripe_customer_id: string | null;
  client_id: string | null;
  number: string | null;
  status: string;
  currency: string;
  total: number;
  amount_due: number;
  amount_paid: number;
  amount_remaining: number;
  collection_method: string;
  due_date: string | null;
  paid_at: string | null;
  hosted_invoice_url: string | null;
  invoice_pdf: string | null;
  stripe_subscription_id: string | null;
  description: string | null;
  stripe_created_at: string | null;
  billing_clients: { name: string; email: string } | null;
};

export type SubscriptionRowDb = {
  id: string;
  stripe_subscription_id: string;
  client_id: string | null;
  status: string;
  description: string | null;
  currency: string;
  amount: number;
  interval: string;
  interval_count: number;
  collection_method: string;
  current_period_end: string | null;
  cancel_at_period_end: boolean;
  paused: boolean;
  billing_clients: { name: string; email: string } | null;
};

export type PaymentRowDb = {
  id: string;
  stripe_invoice_id: string | null;
  amount: number;
  amount_refunded: number;
  currency: string;
  paid_at: string;
  receipt_url: string | null;
  billing_clients: { name: string } | null;
};

/** Multi-currency totals: { gbp: 12000, usd: 500 }. */
export function sumByCurrency<T extends { currency: string }>(rows: T[], pick: (row: T) => number) {
  const totals: Record<string, number> = {};
  for (const row of rows) totals[row.currency] = (totals[row.currency] ?? 0) + pick(row);
  return totals;
}

export function formatTotals(totals: Record<string, number>) {
  const entries = Object.entries(totals).filter(([, v]) => v !== 0);
  if (entries.length === 0) return formatMoney(0, "gbp");
  return entries.map(([currency, minor]) => formatMoney(minor, currency)).join(" · ");
}

/** Monthly-equivalent value of a subscription, for MRR. */
function monthlyMinor(sub: Pick<SubscriptionRowDb, "amount" | "interval" | "interval_count">) {
  const per = sub.amount / sub.interval_count;
  if (sub.interval === "week") return (per * 52) / 12;
  if (sub.interval === "year") return per / 12;
  return per;
}

export async function getBillingOverview() {
  const supabase = getSupabaseAdmin();
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
  const trendStart = new Date(now);
  trendStart.setDate(trendStart.getDate() - 13);
  trendStart.setHours(0, 0, 0, 0);

  const [open, paidMonth, subs, trend, recent, drafts] = await Promise.all([
    supabase.from("stripe_invoices").select("currency, amount_remaining, due_date").eq("status", "open"),
    supabase.from("stripe_payments").select("currency, amount, amount_refunded").gte("paid_at", monthStart),
    supabase.from("stripe_subscriptions").select("currency, amount, interval, interval_count").in("status", ["active", "trialing", "past_due"]).eq("paused", false),
    supabase.from("stripe_payments").select("currency, amount, amount_refunded, paid_at").gte("paid_at", trendStart.toISOString()),
    supabase.from("stripe_payments").select("*, billing_clients(name)").order("paid_at", { ascending: false }).limit(6),
    supabase.from("stripe_invoices").select("id", { count: "exact", head: true }).eq("status", "draft"),
  ]);

  const failed = [open, paidMonth, subs, trend, recent, drafts].find((r) => r.error);
  if (failed?.error) console.error("[billing] overview query failed:", failed.error.message, failed.error.code ?? "");
  const error = Boolean(failed);
  const openRows = open.data ?? [];
  const overdueRows = openRows.filter((r) => r.due_date && new Date(r.due_date).getTime() < now.getTime());

  const mrr: Record<string, number> = {};
  for (const s of subs.data ?? []) mrr[s.currency] = (mrr[s.currency] ?? 0) + Math.round(monthlyMinor(s));

  return {
    error,
    outstanding: sumByCurrency(openRows, (r) => r.amount_remaining),
    outstandingCount: openRows.length,
    overdue: sumByCurrency(overdueRows, (r) => r.amount_remaining),
    overdueCount: overdueRows.length,
    paidThisMonth: sumByCurrency(paidMonth.data ?? [], (r) => r.amount - r.amount_refunded),
    mrr,
    draftCount: drafts.count ?? 0,
    trendRows: trend.data ?? [],
    recentPayments: (recent.data ?? []) as PaymentRowDb[],
  };
}

/** 14-day revenue series in the dominant currency (the one with most revenue). */
export function revenueTrend(rows: { currency: string; amount: number; amount_refunded: number; paid_at: string }[], days = 14) {
  const byCurrency = sumByCurrency(rows, (r) => r.amount - r.amount_refunded);
  const currency = Object.entries(byCurrency).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "gbp";
  const start = new Date();
  start.setDate(start.getDate() - (days - 1));
  start.setHours(0, 0, 0, 0);
  const sums = new Map<string, number>();
  for (const row of rows) {
    if (row.currency !== currency) continue;
    const key = new Date(row.paid_at).toISOString().slice(0, 10);
    sums.set(key, (sums.get(key) ?? 0) + row.amount - row.amount_refunded);
  }
  const points = Array.from({ length: days }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    return {
      date: key,
      label: d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }),
      amount: sums.get(key) ?? 0,
    };
  });
  return { currency, points };
}
