import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

/** Env values pasted into dashboards often carry a trailing space/newline or
 *  wrapping quotes; strip them so a copy-paste slip can't break auth. */
export function cleanEnv(value: string | undefined) {
  return value?.trim().replace(/^["']|["']$/g, "").trim() || undefined;
}

export class StripeNotConfiguredError extends Error {
  constructor() {
    super("Stripe is not configured — set STRIPE_SECRET_KEY in .env");
    this.name = "StripeNotConfiguredError";
  }
}

/** Lazy, cached server-side Stripe client. Throws a clear error when the key
 *  is missing so callers can show a setup banner instead of crashing. */
export function getStripe() {
  const key = cleanEnv(process.env.STRIPE_SECRET_KEY);
  if (!key) throw new StripeNotConfiguredError();
  client ??= new Stripe(key, { maxNetworkRetries: 2, appInfo: { name: "TSN Admin Billing" } });
  return client;
}

export function isStripeConfigured() {
  return Boolean(cleanEnv(process.env.STRIPE_SECRET_KEY));
}

/** sk_test_ / rk_test_ keys run against Stripe's sandbox — shown as a ribbon. */
export function isStripeTestMode() {
  return /^(sk|rk)_test_/.test(cleanEnv(process.env.STRIPE_SECRET_KEY) ?? "");
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL ?? "https://thesocialnexus.co.uk").replace(/\/$/, "");
}

/** Message safe to show an agent: Stripe validation/card errors are written for
 *  humans; anything else stays generic and is logged server-side. */
export function stripeErrorMessage(error: unknown) {
  if (error instanceof StripeNotConfiguredError) return error.message;
  if (error instanceof Stripe.errors.StripeError) {
    if (error.type === "StripeInvalidRequestError" || error.type === "StripeCardError") {
      return error.message;
    }
    if (error.type === "StripeAuthenticationError") {
      return "Stripe rejected the API key. Check STRIPE_SECRET_KEY in Vercel (right key, right mode, no extra spaces).";
    }
    if (error.type === "StripePermissionError") {
      return `The Stripe key doesn't have permission for this. In Stripe, edit the restricted key and allow it. (${error.message})`;
    }
  }
  return "Stripe request failed. Please try again.";
}
