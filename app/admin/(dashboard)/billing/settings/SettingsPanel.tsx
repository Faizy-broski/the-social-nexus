"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { CheckCircle2, Copy, Link2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { FadeIn } from "@/components/admin/FadeIn";
import { BILLING_CURRENCIES } from "@/lib/billing/money";

export type CouponItem = { id: string; name: string; label: string; duration: string; codes: string[] };
export type TaxItem = { id: string; name: string; percentage: number; inclusive: boolean };

const SELECT = "h-9 rounded-lg border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Something went wrong.");
  return json;
}

export function SettingsPanel({ configured, testMode, webhookOk, coupons, taxRates, loadError }: { configured: boolean; testMode: boolean; webhookOk: boolean; coupons: CouponItem[]; taxRates: TaxItem[]; loadError: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);
  const [coupon, setCoupon] = useState({ name: "", kind: "percent" as "percent" | "amount", value: "", currency: "GBP", duration: "once" as "once" | "forever" | "repeating", months: "3", code: "" });
  const [tax, setTax] = useState({ displayName: "", percentage: "", inclusive: false });
  const [link, setLink] = useState({ description: "", amount: "", currency: "GBP", recurring: "" as "" | "week" | "month" | "year" });
  const [linkUrl, setLinkUrl] = useState<string | null>(null);

  async function run(key: string, fn: () => Promise<void>) {
    setBusy(key);
    try { await fn(); } catch (e) { toast.error(e instanceof Error ? e.message : "Something went wrong."); } finally { setBusy(null); }
  }

  const status = (ok: boolean, yes: string, no: string) => (
    <li className="flex items-center gap-2 text-sm">{ok ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <XCircle className="h-4 w-4 text-red-500" />}{ok ? yes : no}</li>
  );

  return (
    <div className="space-y-6">
      <FadeIn>
        <h1 className="text-2xl font-bold tracking-tight">Billing settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">Connection status, discounts, tax rates and payment links.</p>
      </FadeIn>

      <Card className="border-border/60 shadow-sm">
        <CardHeader className="space-y-0"><p className="text-sm font-semibold">Stripe connection</p></CardHeader>
        <CardContent>
          <ul className="space-y-1.5">
            {status(configured, `API key connected (${testMode ? "test mode" : "live mode"})`, "No API key. Add STRIPE_SECRET_KEY to the environment.")}
            {status(webhookOk, "Webhook secret set. Payments update the dashboard automatically.", "No webhook secret. Add STRIPE_WEBHOOK_SECRET so paid invoices appear here automatically.")}
          </ul>
          {webhookOk || (
            <p className="mt-3 text-xs text-muted-foreground">In Stripe: Developers, Webhooks, add endpoint <code className="font-mono">/api/stripe/webhook</code> on your site and select the invoice, subscription, customer and charge events.</p>
          )}
          {loadError && <p className="mt-3 text-sm text-destructive">{loadError}</p>}
        </CardContent>
      </Card>

      {configured && (
        <>
          <Card className="border-border/60 shadow-sm">
            <CardHeader className="space-y-0"><p className="text-sm font-semibold">Discounts</p></CardHeader>
            <CardContent className="space-y-4">
              {coupons.length > 0 && (
                <ul className="divide-y rounded-lg border text-sm">
                  {coupons.map((c) => (
                    <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 px-3 py-2">
                      <span className="font-medium">{c.name}</span>
                      <span className="text-muted-foreground">{c.label} · {c.duration}{c.codes.length ? ` · code ${c.codes.join(", ")}` : ""}</span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="grid gap-3 sm:grid-cols-6">
                <div className="space-y-1.5 sm:col-span-2"><Label htmlFor="cp-name">Name</Label><Input id="cp-name" value={coupon.name} onChange={(e) => setCoupon({ ...coupon, name: e.target.value })} placeholder="Welcome offer" /></div>
                <div className="space-y-1.5 sm:col-span-2"><Label>Type</Label>
                  <div className="flex gap-2">
                    <select aria-label="Discount type" className={SELECT} value={coupon.kind} onChange={(e) => setCoupon({ ...coupon, kind: e.target.value as "percent" | "amount" })}><option value="percent">% off</option><option value="amount">Fixed amount</option></select>
                    <Input aria-label="Discount value" inputMode="decimal" className="w-24" value={coupon.value} onChange={(e) => setCoupon({ ...coupon, value: e.target.value.replace(/[^0-9.]/g, "") })} />
                    {coupon.kind === "amount" && <select aria-label="Currency" className={SELECT} value={coupon.currency} onChange={(e) => setCoupon({ ...coupon, currency: e.target.value })}>{BILLING_CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>}
                  </div>
                </div>
                <div className="space-y-1.5 sm:col-span-2"><Label>Applies</Label>
                  <div className="flex gap-2">
                    <select aria-label="Duration" className={SELECT} value={coupon.duration} onChange={(e) => setCoupon({ ...coupon, duration: e.target.value as typeof coupon.duration })}><option value="once">Once</option><option value="repeating">For some months</option><option value="forever">Forever</option></select>
                    {coupon.duration === "repeating" && <Input aria-label="Months" inputMode="numeric" className="w-16" value={coupon.months} onChange={(e) => setCoupon({ ...coupon, months: e.target.value.replace(/\D/g, "") })} />}
                  </div>
                </div>
                <div className="space-y-1.5 sm:col-span-3"><Label htmlFor="cp-code">Promo code (optional)</Label><Input id="cp-code" value={coupon.code} onChange={(e) => setCoupon({ ...coupon, code: e.target.value.toUpperCase() })} placeholder="WELCOME10" /></div>
                <div className="flex items-end sm:col-span-3">
                  <Button disabled={busy === "coupon"} onClick={() => run("coupon", async () => {
                    await post("/api/admin/billing/coupons", { name: coupon.name, kind: coupon.kind, percentOff: coupon.kind === "percent" ? Number(coupon.value) : undefined, amountOff: coupon.kind === "amount" ? Number(coupon.value) : undefined, currency: coupon.kind === "amount" ? coupon.currency : undefined, duration: coupon.duration, months: coupon.duration === "repeating" ? Number(coupon.months) : undefined, code: coupon.code || undefined });
                    toast.success("Discount created."); setCoupon({ ...coupon, name: "", value: "", code: "" }); router.refresh();
                  })}>{busy === "coupon" && <Loader2 className="h-4 w-4 animate-spin" />} Create discount</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="space-y-0"><p className="text-sm font-semibold">Tax rates</p></CardHeader>
            <CardContent className="space-y-4">
              {taxRates.length > 0 && <ul className="divide-y rounded-lg border text-sm">{taxRates.map((r) => <li key={r.id} className="flex justify-between px-3 py-2"><span className="font-medium">{r.name}</span><span className="text-muted-foreground">{r.percentage}%{r.inclusive ? " (included in price)" : " (added on top)"}</span></li>)}</ul>}
              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-1.5"><Label htmlFor="tx-name">Name</Label><Input id="tx-name" className="w-40" placeholder="VAT" value={tax.displayName} onChange={(e) => setTax({ ...tax, displayName: e.target.value })} /></div>
                <div className="space-y-1.5"><Label htmlFor="tx-pct">Rate %</Label><Input id="tx-pct" inputMode="decimal" className="w-24" placeholder="20" value={tax.percentage} onChange={(e) => setTax({ ...tax, percentage: e.target.value.replace(/[^0-9.]/g, "") })} /></div>
                <label className="flex items-center gap-2 pb-2 text-sm"><input type="checkbox" checked={tax.inclusive} onChange={(e) => setTax({ ...tax, inclusive: e.target.checked })} /> Already included in prices</label>
                <Button disabled={busy === "tax"} onClick={() => run("tax", async () => { await post("/api/admin/billing/tax-rates", { displayName: tax.displayName, percentage: Number(tax.percentage), inclusive: tax.inclusive }); toast.success("Tax rate added."); setTax({ displayName: "", percentage: "", inclusive: false }); router.refresh(); })}>{busy === "tax" && <Loader2 className="h-4 w-4 animate-spin" />} Add tax rate</Button>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-sm">
            <CardHeader className="space-y-0"><p className="text-sm font-semibold">Payment link</p><p className="text-xs text-muted-foreground">A shareable page where anyone can pay a set amount, with no invoice needed. Pick a repeat to make it a sign-up that saves their card.</p></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-1.5"><Label htmlFor="pl-desc">What is it for?</Label><Input id="pl-desc" className="w-64" placeholder="Website deposit" value={link.description} onChange={(e) => setLink({ ...link, description: e.target.value })} /></div>
                <div className="space-y-1.5"><Label htmlFor="pl-amt">Amount</Label><Input id="pl-amt" inputMode="decimal" className="w-28" value={link.amount} onChange={(e) => setLink({ ...link, amount: e.target.value.replace(/[^0-9.]/g, "") })} /></div>
                <select aria-label="Currency" className={SELECT} value={link.currency} onChange={(e) => setLink({ ...link, currency: e.target.value })}>{BILLING_CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select>
                <select aria-label="Repeat" className={SELECT} value={link.recurring} onChange={(e) => setLink({ ...link, recurring: e.target.value as typeof link.recurring })}><option value="">One-off</option><option value="week">Every week</option><option value="month">Every month</option><option value="year">Every year</option></select>
                <Button disabled={busy === "link"} onClick={() => run("link", async () => {
                  const json = await post("/api/admin/billing/payment-links", { currency: link.currency, items: [{ description: link.description, quantity: 1, unitAmount: Number(link.amount) }], recurringInterval: link.recurring || undefined });
                  setLinkUrl(json.item.url);
                })}>{busy === "link" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Link2 className="h-4 w-4" />} Create link</Button>
              </div>
              {linkUrl && (
                <div className="flex items-center gap-2 rounded-lg border bg-muted/30 p-2.5 text-sm">
                  <code className="min-w-0 flex-1 truncate font-mono">{linkUrl}</code>
                  <Button size="sm" variant="outline" onClick={async () => { await navigator.clipboard.writeText(linkUrl); toast.success("Link copied."); }}><Copy className="h-3.5 w-3.5" /> Copy</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
