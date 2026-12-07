import Link from "next/link";
import { ArrowRight, FilePlus2, Repeat, Receipt, Users } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FadeIn } from "@/components/admin/FadeIn";
import { SupabaseErrorBanner } from "@/components/admin/SupabaseErrorBanner";
import { RevenueChart } from "@/components/admin/RevenueChart";
import { formatTotals, getBillingOverview, revenueTrend } from "@/lib/billing/queries";
import { RecentPayments } from "./RecentPayments";

export default async function BillingOverviewPage() {
  let overview: Awaited<ReturnType<typeof getBillingOverview>> | null = null;
  try {
    overview = await getBillingOverview();
  } catch (error) {
    console.error("[admin/billing] overview failed:", error);
  }

  const trend = revenueTrend(overview?.trendRows ?? []);
  const tiles = overview
    ? [
        { label: "Outstanding", value: formatTotals(overview.outstanding), hint: `${overview.outstandingCount} unpaid invoice${overview.outstandingCount === 1 ? "" : "s"}`, href: "/admin/billing/invoices?tab=sent", tone: "" },
        { label: "Overdue", value: formatTotals(overview.overdue), hint: `${overview.overdueCount} past due date`, href: "/admin/billing/invoices?tab=overdue", tone: overview.overdueCount ? "text-red-600" : "" },
        { label: "Paid this month", value: formatTotals(overview.paidThisMonth), hint: "After refunds", href: "/admin/billing/invoices?tab=paid", tone: "text-emerald-700" },
        { label: "Monthly recurring", value: formatTotals(overview.mrr), hint: "Active subscriptions", href: "/admin/billing/recurring", tone: "" },
      ]
    : [];

  return (
    <div className="space-y-6">
      <FadeIn>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              <span className="gradient-text-animated">Billing</span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">Create invoices, set up recurring payments and see what&apos;s been paid.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button className="brand-cta" size="sm" render={<Link href="/admin/billing/invoices/new" />}>
              <FilePlus2 className="h-3.5 w-3.5" /> New invoice
            </Button>
            <Button variant="outline" size="sm" render={<Link href="/admin/billing/recurring/new" />}>
              <Repeat className="h-3.5 w-3.5" /> New recurring
            </Button>
            <Button variant="outline" size="sm" render={<Link href="/admin/billing/quotes/new" />}>
              <Receipt className="h-3.5 w-3.5" /> New quote
            </Button>
            <Button variant="outline" size="sm" render={<Link href="/admin/billing/clients" />}>
              <Users className="h-3.5 w-3.5" /> Clients
            </Button>
          </div>
        </div>
      </FadeIn>

      {(!overview || overview.error) && <SupabaseErrorBanner />}

      {overview && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tiles.map((tile, i) => (
              <FadeIn key={tile.label} delay={0.06 * (i + 1)}>
                <Link href={tile.href} className="group block">
                  <Card className="border-border/60 py-0 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg">
                    <CardContent className="p-5">
                      <p className="text-sm font-medium text-muted-foreground">{tile.label}</p>
                      <p className={`mt-2 text-2xl font-bold tracking-tight ${tile.tone}`}>{tile.value}</p>
                      <p className="mt-3 flex items-center gap-1 text-xs text-muted-foreground">
                        {tile.hint}
                        <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              </FadeIn>
            ))}
          </div>

          {overview.draftCount > 0 && (
            <FadeIn>
              <Link href="/admin/billing/invoices?tab=draft" className="block rounded-lg border bg-background px-4 py-3 text-sm hover:bg-muted/40">
                You have <strong>{overview.draftCount}</strong> draft invoice{overview.draftCount === 1 ? "" : "s"} that haven&apos;t been sent yet.
              </Link>
            </FadeIn>
          )}

          <FadeIn delay={0.3}>
            <RevenueChart data={trend.points} currency={trend.currency} />
          </FadeIn>
          <FadeIn delay={0.36}>
            <RecentPayments items={overview.recentPayments} />
          </FadeIn>
        </>
      )}
    </div>
  );
}
