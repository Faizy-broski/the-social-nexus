"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Loader2, Receipt, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FadeIn } from "@/components/admin/FadeIn";
import { formatMoney } from "@/lib/billing/money";

export type QuoteRow = { id: string; number: string | null; status: string; client: string; total: number; currency: string; expiresAt: string | null; invoiceId: string | null };

const LABEL: Record<string, string> = { draft: "Draft", open: "Awaiting approval", accepted: "Accepted", canceled: "Cancelled" };

export function QuotesManager({ items, error }: { items: QuoteRow[]; error: string | null }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);

  async function act(id: string, action: "accept" | "cancel") {
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/billing/quotes/${id}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
      toast.success(action === "accept" ? "Quote accepted. An invoice has been created." : "Quote cancelled.");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Quotes</h1>
            <p className="mt-1 text-sm text-muted-foreground">Agree a price first. Accepting a quote creates the invoice for you.</p>
          </div>
          <Button className="brand-cta" size="sm" render={<Link href="/admin/billing/quotes/new" />}><Receipt className="h-3.5 w-3.5" /> New quote</Button>
        </div>
      </FadeIn>
      {error && <p className="rounded-lg border bg-background p-4 text-sm text-muted-foreground">{error}</p>}
      {!error && items.length === 0 && <div className="rounded-xl border border-dashed bg-background p-10 text-center text-sm text-muted-foreground">No quotes yet.</div>}
      {items.length > 0 && (
        <div className="overflow-hidden rounded-xl border bg-background">
          <Table>
            <TableHeader><TableRow><TableHead>Quote</TableHead><TableHead>Client</TableHead><TableHead>Status</TableHead><TableHead>Valid until</TableHead><TableHead className="text-right">Total</TableHead><TableHead className="text-right"><span className="sr-only">Actions</span></TableHead></TableRow></TableHeader>
            <TableBody>
              {items.map((q) => (
                <TableRow key={q.id}>
                  <TableCell className="font-medium">{q.number ?? "Draft"}</TableCell>
                  <TableCell>{q.client}</TableCell>
                  <TableCell>{LABEL[q.status] ?? q.status}</TableCell>
                  <TableCell className="text-sm text-muted-foreground">{q.expiresAt ? new Date(q.expiresAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"}</TableCell>
                  <TableCell className="text-right font-medium tabular-nums">{formatMoney(q.total, q.currency)}</TableCell>
                  <TableCell className="text-right">
                    {q.status === "open" && (
                      <div className="flex justify-end gap-1.5">
                        <Button size="sm" variant="outline" disabled={busyId === q.id} onClick={() => act(q.id, "accept")}>{busyId === q.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />} Client agreed</Button>
                        <Button size="sm" variant="ghost" disabled={busyId === q.id} onClick={() => act(q.id, "cancel")}><X className="h-3.5 w-3.5" /> Cancel</Button>
                      </div>
                    )}
                    {q.status === "accepted" && q.invoiceId && <Link href="/admin/billing/invoices" className="text-sm text-muted-foreground underline">View invoice</Link>}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
