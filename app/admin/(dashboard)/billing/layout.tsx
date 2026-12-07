import { AlertTriangle, FlaskConical } from "lucide-react";
import { isStripeConfigured, isStripeTestMode } from "@/lib/stripe";

export default function BillingLayout({ children }: { children: React.ReactNode }) {
  const configured = isStripeConfigured();
  return (
    <div className="space-y-6">
      {!configured && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Stripe isn&apos;t connected yet. Add <code className="font-mono">STRIPE_SECRET_KEY</code> and{" "}
            <code className="font-mono">STRIPE_WEBHOOK_SECRET</code> to your environment, then redeploy. Invoices can&apos;t be created until then.
          </span>
        </div>
      )}
      {configured && isStripeTestMode() && (
        <div className="flex items-center gap-2 rounded-lg border border-violet-300 bg-violet-50 px-4 py-2 text-sm font-medium text-violet-900">
          <FlaskConical className="h-4 w-4" />
          Test mode: invoices here are practice only and no real money moves.
        </div>
      )}
      {children}
    </div>
  );
}
