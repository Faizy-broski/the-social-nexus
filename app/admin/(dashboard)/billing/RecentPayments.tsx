import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMoney } from "@/lib/billing/money";
import type { PaymentRowDb } from "@/lib/billing/queries";

export function RecentPayments({ items }: { items: PaymentRowDb[] }) {
  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <p className="text-sm font-medium text-muted-foreground">Recent payments</p>
        <Link href="/admin/billing/invoices?tab=paid" className="text-xs font-medium text-muted-foreground hover:text-foreground">
          View all
        </Link>
      </CardHeader>
      <CardContent>
        {items.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No payments yet. They appear here as soon as a client pays.</p>
        ) : (
          <ul className="divide-y">
            {items.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{p.billing_clients?.name ?? "Client"}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(p.paid_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                    {p.amount_refunded > 0 && ` · ${formatMoney(p.amount_refunded, p.currency)} refunded`}
                  </p>
                </div>
                <span className="shrink-0 font-semibold tabular-nums text-emerald-700">+{formatMoney(p.amount, p.currency)}</span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
