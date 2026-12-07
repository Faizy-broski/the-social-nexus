/** Currencies Stripe treats as having no minor unit. The four we invoice in are
 *  all two-decimal, but the map keeps conversions correct if one is added. */
const ZERO_DECIMAL = new Set(["bif", "clp", "djf", "gnf", "jpy", "kmf", "krw", "mga", "pyg", "rwf", "ugx", "vnd", "vuv", "xaf", "xof", "xpf"]);

export const BILLING_CURRENCIES = ["GBP", "USD", "EUR", "PKR"] as const;
export type BillingCurrency = (typeof BILLING_CURRENCIES)[number];

function factor(currency: string) {
  return ZERO_DECIMAL.has(currency.toLowerCase()) ? 1 : 100;
}

/** 12.5 (pounds) -> 1250 (pence). Rounds to avoid float drift (e.g. 19.99*100). */
export function toMinor(amount: number, currency: string) {
  return Math.round(amount * factor(currency));
}

export function fromMinor(amount: number, currency: string) {
  return amount / factor(currency);
}

export function formatMoney(minor: number, currency: string) {
  const value = fromMinor(minor, currency);
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: currency.toUpperCase(),
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}
