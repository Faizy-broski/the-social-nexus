"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Copy, ExternalLink, FileText, Loader2, MoreHorizontal, Pause, Play, Repeat, Send, XCircle, Undo2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { FadeIn } from "@/components/admin/FadeIn";
import { formatMoney } from "@/lib/billing/money";
import { TONE_CLASS, invoiceStatus, subscriptionStatus } from "@/lib/billing/status";
import type { InvoiceRowDb, SubscriptionRowDb } from "@/lib/billing/queries";

const every = (interval: string, count: number) => {
  const unit = interval === "week" ? "week" : interval === "year" ? "year" : "month";
  return count === 1 ? `every ${unit}` : `every ${count} ${unit}s`;
};

const shortDate = (value: string | null) =>
  value ? new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—";

export function RecurringManager({ items, invoices }: { items: SubscriptionRowDb[]; invoices: InvoiceRowDb[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cancel, setCancel] = useState<SubscriptionRowDb | null>(null);

  const [viewing, setViewing] = useState<SubscriptionRowDb | null>(null);
  const [sendingId, setSendingId] = useState<string | null>(null);

  /** Newest first. £0 invoices (trials, delayed starts) have nothing to pay. */
  const invoicesFor = (sub: SubscriptionRowDb) =>
    invoices.filter((i) => i.stripe_subscription_id === sub.stripe_subscription_id && i.total > 0);

  async function copyLink(url: string) {
    await navigator.clipboard.writeText(url);
    toast.success("Payment link copied.");
  }

  async function sendInvoice(invoice: InvoiceRowDb) {
    setSendingId(invoice.stripe_invoice_id);
    try {
      const res = await fetch(`/api/admin/billing/invoices/${invoice.stripe_invoice_id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "send" }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
      toast.success("Invoice emailed to the client.");
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setSendingId(null);
    }
  }

  async function act(sub: SubscriptionRowDb, action: string, success: string) {
    setBusyId(sub.stripe_subscription_id);
    try {
      const res = await fetch(`/api/admin/billing/subscriptions/${sub.stripe_subscription_id}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
      toast.success(success);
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
            <h1 className="text-2xl font-bold tracking-tight">Recurring payments</h1>
            <p className="mt-1 text-sm text-muted-foreground">Retainers and plans that bill automatically.</p>
          </div>
          <Button className="brand-cta" size="sm" render={<Link href="/admin/billing/recurring/new" />}>
            <Repeat className="h-3.5 w-3.5" /> New recurring payment
          </Button>
        </div>
      </FadeIn>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-background p-10 text-center text-sm text-muted-foreground">No recurring payments yet.</div>
      ) : (
        <div className="overflow-hidden rounded-xl border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Client</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Next bill</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead className="w-10"><span className="sr-only">Actions</span></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((sub) => {
                const status = subscriptionStatus(sub.status, sub.paused, sub.cancel_at_period_end);
                const live = sub.status !== "canceled";
                const busy = busyId === sub.stripe_subscription_id;
                const latest = invoicesFor(sub)[0];
                const payable = latest && (latest.status === "open" || latest.status === "draft") ? latest : null;
                return (
                  <TableRow key={sub.id} className="cursor-pointer hover:bg-muted/40" onClick={() => setViewing(sub)}>
                    <TableCell>
                      <span className="block max-w-48 truncate font-medium">{sub.billing_clients?.name ?? "—"}</span>
                      <span className="block max-w-48 truncate text-xs text-muted-foreground">{sub.billing_clients?.email}</span>
                    </TableCell>
                    <TableCell className="max-w-56 truncate text-sm">{sub.description ?? "Recurring plan"}<span className="block text-xs text-muted-foreground">{every(sub.interval, sub.interval_count)} · {sub.collection_method === "send_invoice" ? "invoice emailed" : "card charged"}</span></TableCell>
                    <TableCell><span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE_CLASS[status.tone]}`}>{status.label}</span></TableCell>
                    <TableCell className="text-sm text-muted-foreground">{live && sub.current_period_end ? new Date(sub.current_period_end).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "—"}</TableCell>
                    <TableCell className="text-right font-medium tabular-nums">{formatMoney(sub.amount, sub.currency)}</TableCell>
                    <TableCell onClick={(event) => event.stopPropagation()}>
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label="Actions" disabled={busy} />}>
                            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <MoreHorizontal className="h-4 w-4" />}
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-60">
                            {latest?.hosted_invoice_url && <DropdownMenuItem onClick={() => copyLink(latest.hosted_invoice_url as string)}><Copy className="mr-2 h-4 w-4" /> Copy payment link</DropdownMenuItem>}
                            {payable && <DropdownMenuItem onClick={() => sendInvoice(payable)}><Send className="mr-2 h-4 w-4" /> Email latest invoice</DropdownMenuItem>}
                            <DropdownMenuItem onClick={() => setViewing(sub)}><FileText className="mr-2 h-4 w-4" /> View invoices</DropdownMenuItem>
                            {live && (
                              <>
                            <DropdownMenuSeparator />
                            {sub.paused ? (
                              <DropdownMenuItem onClick={() => act(sub, "resume", "Billing resumed.")}><Play className="mr-2 h-4 w-4" /> Resume billing</DropdownMenuItem>
                            ) : (
                              <DropdownMenuItem onClick={() => act(sub, "pause", "Billing paused.")}><Pause className="mr-2 h-4 w-4" /> Pause billing</DropdownMenuItem>
                            )}
                            {sub.cancel_at_period_end && <DropdownMenuItem onClick={() => act(sub, "keep", "Cancellation removed.")}><Undo2 className="mr-2 h-4 w-4" /> Keep going</DropdownMenuItem>}
                            <DropdownMenuSeparator />
                            {!sub.cancel_at_period_end && <DropdownMenuItem onClick={() => act(sub, "cancel_at_period_end", "Will stop after the current period.")}><XCircle className="mr-2 h-4 w-4" /> Cancel at period end</DropdownMenuItem>}
                            <DropdownMenuItem variant="destructive" onClick={() => setCancel(sub)}><XCircle className="mr-2 h-4 w-4" /> Cancel now</DropdownMenuItem>
                              </>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>Invoices for {viewing?.billing_clients?.name ?? "this client"}</DialogTitle>
            <DialogDescription>Copy the payment link to share it yourself, or email the invoice to {viewing?.billing_clients?.email ?? "the client"}.</DialogDescription>
          </DialogHeader>
          {viewing && invoicesFor(viewing).length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">No invoice yet. If you expect one, use &ldquo;Refresh from Stripe&rdquo; on the Invoices page.</p>
          ) : (
            <ul className="divide-y">
              {(viewing ? invoicesFor(viewing) : []).map((inv) => {
                const status = invoiceStatus(inv.status, inv.due_date);
                const unpaid = inv.status === "open" || inv.status === "draft";
                return (
                  <li key={inv.id} className="space-y-2 py-3 text-sm">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-medium">{inv.number ?? "Draft"}</span>
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${TONE_CLASS[status.tone]}`}>{status.label}</span>
                      <span className="ml-auto text-muted-foreground">Due {shortDate(inv.due_date)}</span>
                      <span className="font-medium tabular-nums">{formatMoney(inv.total, inv.currency)}</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {inv.hosted_invoice_url && (
                        <>
                          <Button variant="outline" size="sm" onClick={() => copyLink(inv.hosted_invoice_url as string)}><Copy className="h-3.5 w-3.5" /> Copy link</Button>
                          <Button variant="outline" size="sm" onClick={() => window.open(inv.hosted_invoice_url as string, "_blank", "noopener")}><ExternalLink className="h-3.5 w-3.5" /> Open</Button>
                        </>
                      )}
                      {unpaid && (
                        <Button variant="outline" size="sm" disabled={sendingId !== null} onClick={() => sendInvoice(inv)}>
                          {sendingId === inv.stripe_invoice_id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />} Email invoice
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!cancel} onOpenChange={(open) => !open && setCancel(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel immediately?</AlertDialogTitle>
            <AlertDialogDescription>Billing for {cancel?.billing_clients?.name ?? "this client"} stops right now and can&apos;t be restarted. To stop after the current period instead, use &ldquo;Cancel at period end&rdquo;.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (cancel) void act(cancel, "cancel_now", "Cancelled."); setCancel(null); }}>Cancel now</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
