"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ExternalLink, FilePlus2, Loader2, Plus, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { FadeIn } from "@/components/admin/FadeIn";
import { formatMoney } from "@/lib/billing/money";
import type { BillingClientRow } from "@/lib/billing/service";

export type ClientWithTotals = BillingClientRow & {
  totals: { paid: Record<string, number>; owed: Record<string, number>; count: number };
};

const join = (t: Record<string, number>) => {
  const e = Object.entries(t).filter(([, v]) => v > 0);
  return e.length ? e.map(([c, v]) => formatMoney(v, c)).join(" · ") : "—";
};

export function ClientsManager({ items }: { items: ClientWithTotals[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", company: "", phone: "" });
  const [busy, setBusy] = useState(false);
  const [portalFor, setPortalFor] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? items.filter((c) => `${c.name} ${c.email} ${c.company ?? ""}`.toLowerCase().includes(q)) : items;
  }, [items, search]);

  async function add() {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/billing/clients", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Couldn't add the client.");
      toast.success(json.existing ? "That email is already a client." : "Client added.");
      setOpen(false);
      setForm({ name: "", email: "", company: "", phone: "" });
      router.refresh();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't add the client.");
    } finally {
      setBusy(false);
    }
  }

  async function portal(id: string) {
    setPortalFor(id);
    try {
      const res = await fetch("/api/admin/billing/portal", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ clientId: id }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Couldn't create the link.");
      await navigator.clipboard.writeText(json.url);
      toast.success("Customer portal link copied. Send it to the client so they can update their card and see invoices.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't create the link.");
    } finally {
      setPortalFor(null);
    }
  }

  return (
    <div className="space-y-5">
      <FadeIn>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Clients</h1>
            <p className="mt-1 text-sm text-muted-foreground">People and companies you bill.</p>
          </div>
          <Button className="brand-cta" size="sm" onClick={() => setOpen(true)}><Plus className="h-3.5 w-3.5" /> Add client</Button>
        </div>
      </FadeIn>
      <Input className="max-w-sm" placeholder="Search clients" aria-label="Search clients" value={search} onChange={(e) => setSearch(e.target.value)} />

      {rows.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-background p-10 text-center text-sm text-muted-foreground">No clients yet. They&apos;re added automatically when you invoice a lead.</div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((c) => (
            <div key={c.id} className="rounded-xl border bg-background p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate font-semibold">{c.name}{c.company ? ` · ${c.company}` : ""}</p>
                  <p className="truncate text-sm text-muted-foreground">{c.email}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground">{c.totals.count} invoice{c.totals.count === 1 ? "" : "s"}</span>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
                <div><dt className="text-xs text-muted-foreground">Paid</dt><dd className="font-medium text-emerald-700">{join(c.totals.paid)}</dd></div>
                <div><dt className="text-xs text-muted-foreground">Owed</dt><dd className="font-medium">{join(c.totals.owed)}</dd></div>
              </dl>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="sm" variant="outline" render={<Link href={`/admin/billing/invoices/new?client=${c.id}`} />}><FilePlus2 className="h-3.5 w-3.5" /> Invoice</Button>
                <Button size="sm" variant="outline" render={<Link href={`/admin/billing/recurring/new?client=${c.id}`} />}><Repeat className="h-3.5 w-3.5" /> Recurring</Button>
                <Button size="sm" variant="outline" disabled={portalFor === c.id} onClick={() => portal(c.id)}>
                  {portalFor === c.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <ExternalLink className="h-3.5 w-3.5" />} Portal link
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader><DialogTitle>Add client</DialogTitle><DialogDescription>They&apos;ll be created in Stripe as well.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            {([["name", "Name"], ["email", "Email"], ["company", "Company (optional)"], ["phone", "Phone (optional)"]] as const).map(([k, label]) => (
              <div key={k} className="space-y-1.5"><Label htmlFor={`add-${k}`}>{label}</Label><Input id={`add-${k}`} type={k === "email" ? "email" : "text"} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} /></div>
            ))}
            <Button disabled={busy} onClick={add}>{busy && <Loader2 className="h-4 w-4 animate-spin" />} Add client</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
