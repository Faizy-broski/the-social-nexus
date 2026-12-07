"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { formatMoney } from "@/lib/billing/money";

export type RevenuePoint = { date: string; label: string; amount: number };

export function RevenueChart({ data, currency }: { data: RevenuePoint[]; currency: string }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const total = data.reduce((sum, p) => sum + p.amount, 0);
  const max = Math.max(1, ...data.map((p) => p.amount));
  const active = hovered !== null ? data[hovered] : null;

  return (
    <Card className="border-border/60 shadow-sm">
      <CardHeader className="space-y-0">
        <p className="text-sm font-medium text-muted-foreground">Payments received, last 14 days</p>
        <p className="mt-1 text-2xl font-bold tracking-tight">
          {formatMoney(active ? active.amount : total, currency)}
          <span className="ml-1.5 text-xs font-normal text-muted-foreground">{active ? active.label : "total"}</span>
        </p>
      </CardHeader>
      <CardContent>
        <div role="img" aria-label={`Payments received over the last 14 days: ${formatMoney(total, currency)} in total`} className="flex h-40 items-end gap-1.5">
          {data.map((point, i) => (
            <button
              key={point.date}
              type="button"
              aria-label={`${point.label}: ${formatMoney(point.amount, currency)}`}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onFocus={() => setHovered(i)}
              onBlur={() => setHovered(null)}
              className="flex h-full flex-1 items-end"
            >
              <span
                style={{ height: `${Math.max(3, (point.amount / max) * 100)}%` }}
                className={`w-full rounded-t-md transition-colors ${point.amount ? "bg-brand-teal/70 hover:bg-brand-teal" : "bg-muted"}`}
              />
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
