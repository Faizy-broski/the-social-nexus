"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, Download, ExternalLink, FilePlus2, Loader2, MoreHorizontal, RefreshCw, Send, Undo2, Ban, BadgeCheck, Trash2, CopyPlus, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FadeIn } from "@/components/admin/FadeIn";
import { TablePagination } from "@/components/admin/TablePagination";
import { formatMoney } from "@/lib/billing/money";
import { TONE_CLASS, invoiceStatus } from "@/lib/billing/status";
import type { InvoiceRowDb } from "@/lib/billing/queries";

const TABS = [
  ["all", "All"],
  ["draft", "Draft"],
  ["sent", "Sent"],
  ["overdue", "Overdue"],
  ["paid", "Paid"],
  ["void", "Void"],
] as const;

type Confirm = { invoice: InvoiceRowDb; action: "void" | "write-off" | "pay-offline" | "delete" } | null;

const CONFIRM_COPY = {
  void: { title: "Void this invoice?", body: "The client will no longer be able to pay it. This can't be undone.", cta: "Void invoice" },
  "write-off": { title: "Write this invoice off?", body: "Marks it as uncollectible, so you stop chasing it. It stays on record.", cta: "Write off" },
  "pay-offline": { title: "Mark as paid?", body: "Use this when the client paid by bank transfer or cash. No money is charged through Stripe.", cta: "Mark as paid" },
  delete: { title: "Delete this draft?", body: "Drafts that were never sent can be deleted. This can't be undone.", cta: "Delete draft" },
} as const;

export function InvoicesManager({ items, initialTab }: { items: InvoiceRowDb[]; initialTab?: string }) {
  const router = useRouter();
  const [tab, setTab] = useState<(typeof TABS)[number][0]>(TABS.some(([k]) => k === initialTab) ? (initialTab as "all") : "all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [refund, setRefund] = useState<InvoiceRowDb | null>(null);
  const [refundAmount, setRefundAmount] = useState("");

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((inv) => {
      const label = invoiceStatus(inv.status, inv.due_date).label;
      if (tab === "draft" && inv.status !== "draft") return false;
      if (tab === "sent" && label !== "Sent" && label !== "Overdue") return false;
      if (tab === "overdue" && label !== "Overdue") return false;
      if (tab === "paid" && inv.status !== "paid") return false;
      if (tab === "void" && inv.status !== "void" && inv.status !== "uncollectible") return false;
      if (!q) return true;
      return `${inv.number ?? ""} ${inv.billing_clients?.name ?? ""} ${inv.billing_clients?.email ?? ""} ${inv.description ?? ""}`.toLowerCase().includes(q);
    });
  }, [items, tab, search]);

  const pageSize = 15;
  const pageRows = rows.slice((page - 1) * pageSize, page * pageSize);

  async function run(invoice: InvoiceRowDb, action: string, extra: Record<string, unknown> = {}, success?: string) {
    setBusyId(invoice.stripe_invoice_id);
    try {
      const res = await fetch(`/api/admin/billing/invoices/${invoice.stripe_invoice_id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...extra }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
      toast.success(success ?? "Done.");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setBusyId(null);
    }
  }

  const copyLink = async (url: string) => {
    await navigator.clipboard.writeText(url);
    toast.success("Payment link copied.");
  };

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
            <p className="mt-1 text-sm text-muted-foreground">Everything you&apos;ve billed, and what&apos;s still waiting to be paid.</p>
          </div>
          <div className="flex gap-2">
            <SyncButton />
            <Button className="brand-cta" size="sm" render={<Link href="/admin/billing/invoices/new" />}>
              <FilePlus2 className="h-3.5 w-3.5" /> New invoice
            </Button>
          </div>
        </div>
      </FadeIn>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Invoice status" className="flex flex-wrap gap-1.5">
          {TABS.map(([key, label]) => (
            <button key={key} type="button" role="tab" aria-selected={tab === key} onClick={() => { setTab(key); setPage(1); }} className={`rounded-full px-3.5 py-1.5 text-sm transition-colors ${tab === key ? "bg-brand-navy text-white" : "bg-background text-muted-foreground hover:bg-muted"}`}>
              {label}
            </button>
          ))}
        </div>
        <Input className="w-full sm:w-64" placeholder="Search client or number" aria-label="Search invoices" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} />
      </div>

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-background p-10 text-center text-sm text-muted-foreground">
          {items.length === 0 ? "No invoices yet. Create your first one to get started." : "No invoices match this view."}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Invoice</TableHead>
                <TableHead>Client</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Due</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-10"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pageRows.map((inv) => {
                const status = invoiceStatus(inv.status, inv.due_date);
                const busy = busyId === inv.stripe_invoice_id;
                const unpaid = inv.status === "open";
                return (
                  <TableRow
                    key={inv.id}
                    className={(inv.status === "draft" && !inv.stripe_subscription_id) || inv.hosted_invoice_url ? "cursor-pointer hover:bg-muted/40" : undefined}
                    onClick={() => {
                      if (inv.status === "draft" && !inv.stripe_subscription_id) router.push(`/admin/billing/invoices/${inv.stripe_invoice_id}/edit`);
                      else if (inv.hosted_invoice_url) window.open(inv.hosted_invoice_url, "_blank", "noopener");
                    }}
                  >
                    <TableCell className="font-medium">
                      {inv.number ?? "Draft"}
                      {inv.stripe_subscription_id && <span className="ml-2 rounded bg-muted px-1.5 py-0.5 text-[10px] font-normal uppercase text-muted-foreground">Recurring</span>}
                    </TableCell>
                    <TableCell>
                      <span className="block max-w-48 truncate">{inv.billing_clients?.name ?? "—"}</span>
                      <span className="block max-w-48 truncate text-xs text-muted-foreground">{inv.billing_clients?.email}</span>
                    </TableCell>
                    <TableCell><span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE_CLASS[status.tone]}`}>{status.label}</span></TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {inv.status === "paid" && inv.paid_at ? `Paid ${new Date(inv.paid_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}` : inv.due_date ? new Date(inv.due_date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{formatMoney(inv.total, inv.currency)}</TableCell>
                    <TableCell onClick={(event) => event.stopPropagation()}>
                      <DropdownMenu>
                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Actions for ${inv.number ?? "draft"}`} disabled={busy} />}>
                          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          {inv.status === "draft" && (
                            <DropdownMenuItem onClick={() => run(inv, "send", {}, "Invoice sent.")}><Send className="mr-2 h-4 w-4" /> Send to client</DropdownMenuItem>
                          )}
                          {unpaid && (
                            <DropdownMenuItem onClick={() => run(inv, "remind", {}, "Reminder sent.")}><RefreshCw className="mr-2 h-4 w-4" /> Resend / remind</DropdownMenuItem>
                          )}
                          {inv.hosted_invoice_url && (
                            <>
                              <DropdownMenuItem onClick={() => copyLink(inv.hosted_invoice_url as string)}><Copy className="mr-2 h-4 w-4" /> Copy payment link</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => window.open(inv.hosted_invoice_url as string, "_blank", "noopener")}><ExternalLink className="mr-2 h-4 w-4" /> Open invoice page</DropdownMenuItem>
                            </>
                          )}
                          {inv.invoice_pdf && <DropdownMenuItem onClick={() => window.open(inv.invoice_pdf as string, "_blank", "noopener")}><Download className="mr-2 h-4 w-4" /> Download PDF</DropdownMenuItem>}
                          {inv.status === "draft" && !inv.stripe_subscription_id && <DropdownMenuItem onClick={() => router.push(`/admin/billing/invoices/${inv.stripe_invoice_id}/edit`)}><Pencil className="mr-2 h-4 w-4" /> Edit draft</DropdownMenuItem>}
                          <DropdownMenuItem onClick={() => run(inv, "duplicate", {}, "Draft copy created.")}><CopyPlus className="mr-2 h-4 w-4" /> Duplicate</DropdownMenuItem>
                          {(unpaid || inv.status === "paid" || inv.status === "draft") && <DropdownMenuSeparator />}
                          {unpaid && <DropdownMenuItem onClick={() => setConfirm({ invoice: inv, action: "pay-offline" })}><BadgeCheck className="mr-2 h-4 w-4" /> Mark as paid (offline)</DropdownMenuItem>}
                          {inv.status === "paid" && <DropdownMenuItem onClick={() => { setRefund(inv); setRefundAmount(""); }}><Undo2 className="mr-2 h-4 w-4" /> Refund</DropdownMenuItem>}
                          {unpaid && <DropdownMenuItem onClick={() => setConfirm({ invoice: inv, action: "write-off" })}><Ban className="mr-2 h-4 w-4" /> Write off</DropdownMenuItem>}
                          {unpaid && <DropdownMenuItem variant="destructive" onClick={() => setConfirm({ invoice: inv, action: "void" })}><Ban className="mr-2 h-4 w-4" /> Void</DropdownMenuItem>}
                          {inv.status === "draft" && <DropdownMenuItem variant="destructive" onClick={() => setConfirm({ invoice: inv, action: "delete" })}><Trash2 className="mr-2 h-4 w-4" /> Delete draft</DropdownMenuItem>}
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <div className="px-4 pb-4"><TablePagination page={page} totalPages={Math.ceil(rows.length / pageSize)} onPageChange={setPage} /></div>
        </div>
      )}

      <AlertDialog open={!!confirm} onOpenChange={(open) => !open && setConfirm(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{confirm && CONFIRM_COPY[confirm.action].title}</AlertDialogTitle>
            <AlertDialogDescription>{confirm && CONFIRM_COPY[confirm.action].body}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (confirm) void run(confirm.invoice, confirm.action, {}, "Done."); setConfirm(null); }}>
              {confirm && CONFIRM_COPY[confirm.action].cta}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={!!refund} onOpenChange={(open) => !open && setRefund(null)}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Refund {refund?.number}</DialogTitle>
            <DialogDescription>Card payments only. Leave blank to refund the full {refund && formatMoney(refund.amount_paid, refund.currency)}.</DialogDescription>
          </DialogHeader>
          <div className="space-y-1.5">
            <Label htmlFor="refund">Amount ({refund?.currency.toUpperCase()})</Label>
            <Input id="refund" inputMode="decimal" placeholder="Full amount" value={refundAmount} onChange={(e) => setRefundAmount(e.target.value.replace(/[^0-9.]/g, ""))} />
          </div>
          <Button onClick={() => { if (refund) void run(refund, "refund", refundAmount ? { amount: Number(refundAmount) } : {}, "Refund issued."); setRefund(null); }}>Issue refund</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SyncButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <Button variant="outline" size="sm" disabled={busy} onClick={async () => {
      setBusy(true);
      try {
        const res = await fetch("/api/admin/billing/sync", { method: "POST" });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error ?? "Refresh failed.");
        toast.success(`Refreshed from Stripe: ${json.invoices} invoices, ${json.subscriptions} subscriptions.`);
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Refresh failed.");
      } finally {
        setBusy(false);
      }
    }}>
      {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="h-3.5 w-3.5" />} Refresh from Stripe
    </Button>
  );
}
