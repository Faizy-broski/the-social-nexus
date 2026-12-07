"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Check, Loader2, Plus, Search, Trash2, UserPlus, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { BILLING_CURRENCIES, formatMoney, toMinor } from "@/lib/billing/money";
import { invoiceSchema, quoteSchema, subscriptionSchema } from "@/lib/validations/billing";
import type { ComposerClient, ComposerData, ComposerLead } from "@/lib/billing/composer-data";

export type ComposerMode = "invoice" | "subscription" | "quote";

/** Existing draft invoice being edited: pre-fills the form, saves with PUT. */
export type EditDraft = {
  invoiceId: string;
  currency: string;
  collection: "send_invoice" | "charge_automatically";
  dueMode: "receipt" | "days" | "date";
  dueDays: number;
  dueDate: string;
  items: { description: string; quantity: number; unitAmount: number }[];
  memo: string;
  footer: string;
  taxRateId: string;
};

type Line = { key: string; description: string; quantity: string; unitAmount: string };
const newLine = (): Line => ({ key: crypto.randomUUID(), description: "", quantity: "1", unitAmount: "" });

const SELECT =
  "h-9 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

const COPY: Record<ComposerMode, { title: string; blurb: string; endpoint: string; back: string }> = {
  invoice: {
    title: "New invoice",
    blurb: "Pick a client, add what you're charging for, choose when it's due, and send.",
    endpoint: "/api/admin/billing/invoices",
    back: "/admin/billing/invoices",
  },
  subscription: {
    title: "New recurring payment",
    blurb: "Bill a client automatically every week, month or year.",
    endpoint: "/api/admin/billing/subscriptions",
    back: "/admin/billing/recurring",
  },
  quote: {
    title: "New quote",
    blurb: "Send a price for approval. When the client agrees, it becomes an invoice.",
    endpoint: "/api/admin/billing/quotes",
    back: "/admin/billing/quotes",
  },
};

export function DocumentComposer({
  mode,
  data,
  initialClientId,
  initialLeadId,
  edit,
}: {
  mode: ComposerMode;
  data: ComposerData;
  initialClientId?: string;
  initialLeadId?: string;
  edit?: EditDraft;
}) {
  const router = useRouter();
  const copy = edit ? { ...COPY.invoice, title: "Edit draft invoice", blurb: "Change the items or terms, then save the draft or send it." } : COPY[mode];

  const [clients, setClients] = useState<ComposerClient[]>(data.clients);
  const [client, setClient] = useState<ComposerClient | null>(data.clients.find((c) => c.id === initialClientId) ?? null);
  const [query, setQuery] = useState("");
  const [adding, setAdding] = useState(false);
  const [draftClient, setDraftClient] = useState({ name: "", email: "", company: "", phone: "" });
  const [clientBusy, setClientBusy] = useState(false);

  const [currency, setCurrency] = useState<string>(edit?.currency ?? client?.default_currency ?? "GBP");
  const [lines, setLines] = useState<Line[]>(() =>
    edit?.items.length
      ? edit.items.map((i) => ({ key: crypto.randomUUID(), description: i.description, quantity: String(i.quantity), unitAmount: String(i.unitAmount) }))
      : [newLine()],
  );

  // Invoice terms
  const [collection, setCollection] = useState<"send_invoice" | "charge_automatically">(edit?.collection ?? "send_invoice");
  const [dueMode, setDueMode] = useState<"receipt" | "days" | "date">(edit?.dueMode ?? "days");
  const [dueDays, setDueDays] = useState(edit?.dueDays ?? 14);
  const [dueDate, setDueDate] = useState(edit?.dueDate ?? "");
  // Recurring
  const [interval, setInterval_] = useState<"week" | "month" | "year">("month");
  const [intervalCount, setIntervalCount] = useState(1);
  const [startDate, setStartDate] = useState("");
  const [trialDays, setTrialDays] = useState("");
  const [cycles, setCycles] = useState("");
  // Quote
  const [validDays, setValidDays] = useState(14);
  // Shared extras
  const [discountKind, setDiscountKind] = useState<"none" | "coupon" | "code">("none");
  const [couponId, setCouponId] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [taxRateId, setTaxRateId] = useState(edit?.taxRateId ?? "");
  const [memo, setMemo] = useState(edit?.memo ?? "");
  const [footer, setFooter] = useState(edit?.footer ?? "");

  const [busy, setBusy] = useState<null | "draft" | "send">(null);
  const [error, setError] = useState<string | null>(null);

  const [requestId, setRequestId] = useState(() => crypto.randomUUID());

  const leadsMatching = useMemo(() => {
    const q = query.trim().toLowerCase();
    const match = (x: { name: string; email: string; company: string | null }) =>
      !q || `${x.name} ${x.email} ${x.company ?? ""}`.toLowerCase().includes(q);
    return {
      clients: clients.filter(match).slice(0, 6),
      leads: q ? data.leads.filter(match).slice(0, 5) : data.leads.slice(0, 3),
    };
  }, [query, clients, data.leads]);

  const parsedLines = lines.map((l) => ({
    description: l.description.trim(),
    quantity: Number(l.quantity),
    unitAmount: Number(l.unitAmount),
  }));
  const subtotal = parsedLines.reduce((sum, l) => sum + (l.quantity > 0 && l.unitAmount > 0 ? l.quantity * l.unitAmount : 0), 0);
  const taxRate = data.taxRates.find((r) => r.id === taxRateId);
  const taxAmount = taxRate && !taxRate.inclusive ? (subtotal * taxRate.percentage) / 100 : 0;
  const coupon = data.coupons.find((c) => c.id === couponId);

  async function createClient(body: Record<string, unknown>) {
    setClientBusy(true);
    try {
      const res = await fetch("/api/admin/billing/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Couldn't add the client.");
      const item = json.item as ComposerClient;
      const chosen = { ...item, source: "client" as const };
      setClients((prev) => (prev.some((c) => c.id === chosen.id) ? prev : [chosen, ...prev]));
      setClient(chosen);
      setCurrency(chosen.default_currency ?? "GBP");
      setAdding(false);
      setDraftClient({ name: "", email: "", company: "", phone: "" });
      setQuery("");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't add the client.");
    } finally {
      setClientBusy(false);
    }
  }

  const pickLead = (lead: ComposerLead) =>
    createClient({ name: lead.name, email: lead.email, company: lead.company ?? undefined, leadId: lead.id });

  // Landing from a lead's "Create invoice" button: add them as a client once.
  const leadHandled = useRef(false);
  useEffect(() => {
    if (!initialLeadId || leadHandled.current) return;
    leadHandled.current = true;
    const lead = data.leads.find((l) => l.id === initialLeadId);
    // Deferred a tick so the state updates inside createClient aren't synchronous in the effect.
    if (lead) void Promise.resolve().then(() => createClient({ name: lead.name, email: lead.email, company: lead.company ?? undefined, leadId: lead.id }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function update(index: number, patch: Partial<Line>) {
    setLines((prev) => prev.map((l, i) => (i === index ? { ...l, ...patch } : l)));
  }

  async function submit(action: "draft" | "send") {
    setError(null);
    const common = {
      clientId: client?.id ?? "",
      currency,
      items: parsedLines,
      couponId: discountKind === "coupon" && couponId ? couponId : undefined,
      promoCode: discountKind === "code" && promoCode ? promoCode : undefined,
      taxRateId: taxRateId || undefined,
      memo: memo || undefined,
      requestId,
    };
    const payload =
      mode === "invoice"
        ? { ...common, collection, dueMode, dueDays: dueMode === "days" ? dueDays : undefined, dueDate: dueMode === "date" ? dueDate : undefined, footer: footer || undefined, action }
        : mode === "subscription"
          ? {
              ...common,
              interval,
              intervalCount,
              collection,
              dueDays,
              startDate: startDate || undefined,
              trialDays: trialDays ? Number(trialDays) : undefined,
              cycles: cycles ? Number(cycles) : undefined,
            }
          : { clientId: common.clientId, currency, items: parsedLines, validDays, memo: memo || undefined, requestId };

    const schema = mode === "invoice" ? invoiceSchema : mode === "subscription" ? subscriptionSchema : quoteSchema;
    const check = schema.safeParse(payload);
    if (!check.success) {
      setError(check.error.issues[0]?.message ?? "Please check the form.");
      return;
    }

    setBusy(action);
    try {
      const res = await fetch(edit ? `/api/admin/billing/invoices/${edit.invoiceId}` : copy.endpoint, { method: edit ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
      toast.success(
        mode === "invoice" ? (action === "send" ? (edit ? "Invoice saved and sent." : "Invoice created and sent.") : "Draft saved.") : mode === "subscription" ? "Recurring payment started." : "Quote created.",
        json.item?.url ? { description: "Payment link is on the invoice page.", action: { label: "Copy link", onClick: () => navigator.clipboard.writeText(json.item.url) } } : undefined,
      );
      router.push(copy.back);
      router.refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      setRequestId(crypto.randomUUID()); // a corrected retry must not reuse the failed request's key
    } finally {
      setBusy(null);
    }
  }

  const per = interval === "week" ? "week" : interval === "year" ? "year" : "month";
  const everyLabel = intervalCount === 1 ? per : `${intervalCount} ${per}s`;
  const primaryLabel =
    mode === "invoice"
      ? collection === "charge_automatically"
        ? (edit ? "Save and charge card" : "Create and charge card")
        : (edit ? "Save and send" : "Create and send")
      : mode === "subscription"
        ? "Start recurring billing"
        : "Create quote";

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">{copy.title}</h1>
        <p className="mt-1 text-sm text-muted-foreground">{copy.blurb}</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          {/* 1. Client */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="space-y-0">
              <p className="text-sm font-semibold">1. Who is it for?</p>
            </CardHeader>
            <CardContent className="space-y-3">
              {client ? (
                <div className="flex items-center justify-between rounded-lg border bg-muted/30 p-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{client.name}{client.company ? ` · ${client.company}` : ""}</p>
                    <p className="truncate text-sm text-muted-foreground">{client.email}</p>
                  </div>
                  {!edit && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => setClient(null)}>
                      <X className="h-3.5 w-3.5" /> Change
                    </Button>
                  )}
                </div>
              ) : adding ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label htmlFor="c-name">Name</Label>
                    <Input id="c-name" value={draftClient.name} onChange={(e) => setDraftClient({ ...draftClient, name: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-email">Email</Label>
                    <Input id="c-email" type="email" value={draftClient.email} onChange={(e) => setDraftClient({ ...draftClient, email: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-company">Company (optional)</Label>
                    <Input id="c-company" value={draftClient.company} onChange={(e) => setDraftClient({ ...draftClient, company: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="c-phone">Phone (optional)</Label>
                    <Input id="c-phone" value={draftClient.phone} onChange={(e) => setDraftClient({ ...draftClient, phone: e.target.value })} />
                  </div>
                  <div className="flex gap-2 sm:col-span-2">
                    <Button type="button" size="sm" disabled={clientBusy} onClick={() => createClient({ ...draftClient, defaultCurrency: currency })}>
                      {clientBusy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Add client
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setAdding(false)}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input className="pl-9" placeholder="Search clients and leads by name, email or company" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search clients and leads" />
                  </div>
                  <ul className="divide-y rounded-lg border">
                    {leadsMatching.clients.map((c) => (
                      <li key={c.id}>
                        <button type="button" onClick={() => { setClient(c); setCurrency(c.default_currency ?? "GBP"); }} className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-muted/50">
                          <span className="min-w-0"><span className="block truncate font-medium">{c.name}</span><span className="block truncate text-xs text-muted-foreground">{c.email}</span></span>
                          <span className="shrink-0 text-xs text-muted-foreground">Client</span>
                        </button>
                      </li>
                    ))}
                    {leadsMatching.leads.map((l) => (
                      <li key={l.id}>
                        <button type="button" disabled={clientBusy} onClick={() => pickLead(l)} className="flex w-full items-center justify-between gap-3 px-3 py-2.5 text-left text-sm hover:bg-muted/50">
                          <span className="min-w-0"><span className="block truncate font-medium">{l.name}</span><span className="block truncate text-xs text-muted-foreground">{l.email}</span></span>
                          <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">Lead</span>
                        </button>
                      </li>
                    ))}
                    {leadsMatching.clients.length + leadsMatching.leads.length === 0 && <li className="px-3 py-4 text-center text-sm text-muted-foreground">No match. Add them as a new client.</li>}
                  </ul>
                  <Button type="button" variant="outline" size="sm" onClick={() => setAdding(true)}>
                    <UserPlus className="h-3.5 w-3.5" /> Add a new client
                  </Button>
                </>
              )}
            </CardContent>
          </Card>

          {/* 2. Items */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="flex-row items-center justify-between space-y-0">
              <p className="text-sm font-semibold">2. What are you charging for?</p>
              <select aria-label="Currency" value={currency} disabled={Boolean(edit)} onChange={(e) => setCurrency(e.target.value)} className={`${SELECT} w-24`}>
                {BILLING_CURRENCIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </CardHeader>
            <CardContent className="space-y-3">
              {lines.map((line, i) => (
                <div key={line.key} className="grid grid-cols-[1fr_72px_110px_auto] items-end gap-2">
                  <div className="space-y-1">
                    {i === 0 && <Label className="text-xs">Description</Label>}
                    <Input aria-label={`Item ${i + 1} description`} placeholder="e.g. Website design, 50% deposit" value={line.description} onChange={(e) => update(i, { description: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    {i === 0 && <Label className="text-xs">Qty</Label>}
                    <Input aria-label={`Item ${i + 1} quantity`} inputMode="numeric" value={line.quantity} onChange={(e) => update(i, { quantity: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    {i === 0 && <Label className="text-xs">Price each</Label>}
                    <Input aria-label={`Item ${i + 1} price`} inputMode="decimal" placeholder="0.00" value={line.unitAmount} onChange={(e) => update(i, { unitAmount: e.target.value.replace(/[^0-9.]/g, "") })} />
                  </div>
                  <Button type="button" variant="ghost" size="icon" aria-label={`Remove item ${i + 1}`} disabled={lines.length === 1} onClick={() => setLines((prev) => prev.filter((_, idx) => idx !== i))}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setLines((prev) => [...prev, newLine()])}>
                  <Plus className="h-3.5 w-3.5" /> Add item
                </Button>
                {data.presets.length > 0 && (
                  <select
                    aria-label="Add a saved service"
                    value=""
                    onChange={(e) => {
                      const preset = data.presets.find((p) => p.id === e.target.value);
                      if (!preset) return;
                      setCurrency(preset.currency);
                      setLines((prev) => [...prev.filter((l) => l.description || l.unitAmount), { key: crypto.randomUUID(), description: preset.description, quantity: "1", unitAmount: String(preset.amount) }]);
                    }}
                    className={`${SELECT} w-auto min-w-52`}
                  >
                    <option value="">Add from saved services…</option>
                    {data.presets.map((p) => <option key={p.id} value={p.id}>{p.name} · {formatMoney(toMinor(p.amount, p.currency), p.currency)}</option>)}
                  </select>
                )}
              </div>
            </CardContent>
          </Card>

          {/* 3. Terms */}
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="space-y-0">
              <p className="text-sm font-semibold">{mode === "quote" ? "3. Quote details" : mode === "subscription" ? "3. How often?" : "3. When is it due?"}</p>
            </CardHeader>
            <CardContent className="space-y-5">
              {mode === "subscription" && (
                <div className="grid gap-3 sm:grid-cols-3">
                  <div className="space-y-1.5">
                    <Label>Repeat every</Label>
                    <div className="flex gap-2">
                      <Input aria-label="Interval count" className="w-16" inputMode="numeric" value={intervalCount} onChange={(e) => setIntervalCount(Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1))} />
                      <select aria-label="Interval" value={interval} onChange={(e) => setInterval_(e.target.value as typeof interval)} className={SELECT}>
                        <option value="week">week(s)</option><option value="month">month(s)</option><option value="year">year(s)</option>
                      </select>
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="start">Start on (optional)</Label>
                    <Input id="start" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="trial">Free trial days (optional)</Label>
                    <Input id="trial" inputMode="numeric" placeholder="0" value={trialDays} onChange={(e) => setTrialDays(e.target.value.replace(/\D/g, ""))} />
                  </div>
                  <div className="space-y-1.5 sm:col-span-3">
                    <Label htmlFor="cycles">Stop after (optional)</Label>
                    <div className="flex items-center gap-2">
                      <Input id="cycles" className="w-24" inputMode="numeric" placeholder="∞" value={cycles} onChange={(e) => setCycles(e.target.value.replace(/\D/g, ""))} />
                      <span className="text-sm text-muted-foreground">payments. Leave blank to continue until you cancel.</span>
                    </div>
                  </div>
                </div>
              )}

              {mode !== "quote" && (
                <div className="space-y-2">
                  <Label>How does the client pay?</Label>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {([
                      ["send_invoice", mode === "invoice" ? "Email them an invoice" : "Email an invoice each time", "They get a link and pay by card or bank."],
                      ["charge_automatically", "Charge their saved card", "Only works if they already have a card on file."],
                    ] as const).map(([value, title, hint]) => (
                      <button key={value} type="button" aria-pressed={collection === value} onClick={() => setCollection(value)} className={`rounded-lg border p-3 text-left text-sm transition-colors ${collection === value ? "border-brand-teal bg-brand-teal/10" : "hover:bg-muted/50"}`}>
                        <span className="flex items-center gap-1.5 font-medium">{collection === value && <Check className="h-3.5 w-3.5" />}{title}</span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mode === "invoice" && collection === "send_invoice" && (
                <div className="space-y-2">
                  <Label>Payment due</Label>
                  <div className="flex flex-wrap gap-2">
                    {([["receipt", "On receipt", 0], ["days", "7 days", 7], ["days", "14 days", 14], ["days", "30 days", 30], ["days", "60 days", 60]] as const).map(([m, label, d]) => {
                      const active = dueMode === m && (m === "receipt" || dueDays === d);
                      return (
                        <button key={label} type="button" aria-pressed={active} onClick={() => { setDueMode(m); if (m === "days") setDueDays(d); }} className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${active ? "border-brand-navy bg-brand-navy text-white" : "hover:bg-muted/50"}`}>
                          {label}
                        </button>
                      );
                    })}
                    <button type="button" aria-pressed={dueMode === "date"} onClick={() => setDueMode("date")} className={`rounded-full border px-4 py-1.5 text-sm transition-colors ${dueMode === "date" ? "border-brand-navy bg-brand-navy text-white" : "hover:bg-muted/50"}`}>Pick a date</button>
                  </div>
                  {dueMode === "date" && <Input type="date" aria-label="Due date" className="w-48" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />}
                </div>
              )}

              {mode === "subscription" && collection === "send_invoice" && (
                <div className="space-y-1.5">
                  <Label htmlFor="due-days">Days to pay each invoice</Label>
                  <Input id="due-days" className="w-24" inputMode="numeric" value={dueDays} onChange={(e) => setDueDays(Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1))} />
                </div>
              )}

              {mode === "quote" && (
                <div className="space-y-1.5">
                  <Label htmlFor="valid">Quote is valid for (days)</Label>
                  <Input id="valid" className="w-24" inputMode="numeric" value={validDays} onChange={(e) => setValidDays(Math.max(1, Number(e.target.value.replace(/\D/g, "")) || 1))} />
                </div>
              )}
            </CardContent>
          </Card>

          {/* 4. Extras */}
          {mode !== "quote" && (
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="space-y-0"><p className="text-sm font-semibold">4. Discount, tax and notes (optional)</p></CardHeader>
              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label>Discount</Label>
                  <div className="flex flex-wrap items-center gap-2">
                    {(["none", "coupon", "code"] as const).map((k) => (
                      <button key={k} type="button" aria-pressed={discountKind === k} onClick={() => setDiscountKind(k)} className={`rounded-full border px-4 py-1.5 text-sm ${discountKind === k ? "border-brand-navy bg-brand-navy text-white" : "hover:bg-muted/50"}`}>
                        {k === "none" ? "No discount" : k === "coupon" ? "Saved discount" : "Promo code"}
                      </button>
                    ))}
                  </div>
                  {discountKind === "coupon" && (
                    data.coupons.length ? (
                      <select aria-label="Saved discount" value={couponId} onChange={(e) => setCouponId(e.target.value)} className={SELECT}>
                        <option value="">Choose a discount…</option>
                        {data.coupons.map((c) => <option key={c.id} value={c.id}>{c.name} ({c.label})</option>)}
                      </select>
                    ) : <p className="text-sm text-muted-foreground">No saved discounts yet. Create one in Billing settings.</p>
                  )}
                  {discountKind === "code" && <Input aria-label="Promo code" className="w-56" placeholder="e.g. WELCOME10" value={promoCode} onChange={(e) => setPromoCode(e.target.value.toUpperCase())} />}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="tax">Tax</Label>
                  <select id="tax" value={taxRateId} onChange={(e) => setTaxRateId(e.target.value)} className={SELECT}>
                    <option value="">No tax</option>
                    {data.taxRates.map((r) => <option key={r.id} value={r.id}>{r.name} ({r.percentage}%{r.inclusive ? ", included in price" : ""})</option>)}
                  </select>
                  {data.taxRates.length === 0 && <p className="text-xs text-muted-foreground">Add a tax rate such as VAT 20% in Billing settings to use it here.</p>}
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="memo">Note to client (optional)</Label>
                  <Textarea id="memo" rows={3} maxLength={1000} value={memo} onChange={(e) => setMemo(e.target.value)} placeholder="Shown on the invoice, e.g. Thank you for your business." />
                </div>
                {mode === "invoice" && (
                  <div className="space-y-1.5">
                    <Label htmlFor="footer">Footer (optional)</Label>
                    <Input id="footer" maxLength={500} value={footer} onChange={(e) => setFooter(e.target.value)} placeholder="e.g. Bank transfer details" />
                  </div>
                )}
              </CardContent>
            </Card>
          )}
          {mode === "quote" && (
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="space-y-0"><p className="text-sm font-semibold">4. Note to client (optional)</p></CardHeader>
              <CardContent><Textarea aria-label="Note to client" rows={3} maxLength={1000} value={memo} onChange={(e) => setMemo(e.target.value)} /></CardContent>
            </Card>
          )}
        </div>

        {/* Live preview + actions */}
        <div className="space-y-4 lg:sticky lg:top-20">
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="space-y-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{mode === "quote" ? "Quote" : mode === "subscription" ? "Recurring" : "Invoice"} preview</p>
              <p className="mt-1 truncate text-lg font-bold">{client ? client.name : "Choose a client"}</p>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <ul className="divide-y">
                {parsedLines.filter((l) => l.description || l.unitAmount).map((l, i) => (
                  <li key={i} className="flex justify-between gap-3 py-2">
                    <span className="min-w-0 truncate">{l.quantity > 1 ? `${l.quantity} × ` : ""}{l.description || "Untitled item"}</span>
                    <span className="shrink-0 tabular-nums">{formatMoney(toMinor((l.quantity || 0) * (l.unitAmount || 0), currency), currency)}</span>
                  </li>
                ))}
                {!parsedLines.some((l) => l.description || l.unitAmount) && <li className="py-3 text-muted-foreground">Your items will appear here.</li>}
              </ul>
              <div className="space-y-1 border-t pt-3">
                <Row label="Subtotal" value={formatMoney(toMinor(subtotal, currency), currency)} />
                {discountKind === "coupon" && coupon && <Row label={`Discount: ${coupon.name}`} value={coupon.label} muted />}
                {discountKind === "code" && promoCode && <Row label={`Promo code ${promoCode}`} value="applied" muted />}
                {taxRate && <Row label={`${taxRate.name} ${taxRate.percentage}%${taxRate.inclusive ? " (included)" : ""}`} value={taxRate.inclusive ? "—" : formatMoney(toMinor(taxAmount, currency), currency)} muted />}
                <div className="flex justify-between pt-1 text-base font-bold">
                  <span>{mode === "subscription" ? `Every ${everyLabel}` : "Total"}</span>
                  <span className="tabular-nums">{formatMoney(toMinor(subtotal + taxAmount, currency), currency)}</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground">Estimate only. Stripe works out the final total, including any discount.</p>
              {mode === "invoice" && collection === "send_invoice" && (
                <p className="text-xs text-muted-foreground">
                  Due: {dueMode === "receipt" ? "on receipt" : dueMode === "date" ? dueDate || "pick a date" : `${dueDays} days after sending`}
                </p>
              )}
            </CardContent>
          </Card>

          {error && <p role="alert" className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}

          <div className="flex flex-col gap-2">
            <Button className="brand-cta" disabled={busy !== null} onClick={() => submit("send")}>
              {busy === "send" && <Loader2 className="h-4 w-4 animate-spin" />} {primaryLabel}
            </Button>
            {mode === "invoice" && (
              <Button variant="outline" disabled={busy !== null} onClick={() => submit("draft")}>
                {busy === "draft" && <Loader2 className="h-4 w-4 animate-spin" />} {edit ? "Save changes" : "Save as draft"}
              </Button>
            )}
            <Button variant="ghost" disabled={busy !== null} onClick={() => router.push(copy.back)}>Cancel</Button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, muted }: { label: string; value: string; muted?: boolean }) {
  return (
    <div className={`flex justify-between ${muted ? "text-muted-foreground" : ""}`}>
      <span>{label}</span>
      <span className="tabular-nums">{value}</span>
    </div>
  );
}
