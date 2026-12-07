import { z } from "zod";
import { BILLING_CURRENCIES } from "@/lib/billing/money";

const currency = z.enum(BILLING_CURRENCIES);
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

export const clientSchema = z.object({
  name: z.string().trim().min(1, "Enter the client's name.").max(120),
  email: z.string().trim().email("Enter a valid email address.").max(200),
  company: optionalText(120),
  phone: optionalText(40),
  leadId: z.string().uuid().optional(),
  defaultCurrency: currency.default("GBP"),
  notes: optionalText(1000),
});
export type ClientInput = z.input<typeof clientSchema>;

export const lineItemSchema = z.object({
  description: z.string().trim().min(1, "Every item needs a description.").max(250),
  quantity: z.number().int("Quantity must be a whole number.").min(1).max(100000),
  unitAmount: z.number().positive("Item price must be greater than 0.").max(10_000_000),
});

const common = {
  clientId: z.string().uuid("Choose a client."),
  currency,
  items: z.array(lineItemSchema).min(1, "Add at least one item.").max(50),
  /** Existing Stripe coupon id, or a customer-facing promo code typed by the agent. */
  couponId: z.string().trim().optional(),
  promoCode: z.string().trim().max(60).optional(),
  taxRateId: z.string().trim().optional(),
  memo: optionalText(1000),
  /** Client-generated id so a double click or retry can't create two invoices. */
  requestId: z.string().uuid(),
};

export const invoiceSchema = z
  .object({
    ...common,
    dueMode: z.enum(["receipt", "days", "date"]),
    dueDays: z.number().int().min(1).max(365).optional(),
    dueDate: z.string().optional(),
    collection: z.enum(["send_invoice", "charge_automatically"]),
    footer: optionalText(500),
    action: z.enum(["draft", "send"]),
  })
  .superRefine((value, ctx) => {
    if (value.collection === "charge_automatically") return;
    if (value.dueMode === "days" && !value.dueDays) {
      ctx.addIssue({ code: "custom", path: ["dueDays"], message: "Choose how many days the client has to pay." });
    }
    if (value.dueMode === "date") {
      const t = value.dueDate ? new Date(value.dueDate).getTime() : NaN;
      if (Number.isNaN(t) || t <= Date.now()) {
        ctx.addIssue({ code: "custom", path: ["dueDate"], message: "Pick a due date in the future." });
      }
    }
  });
export type InvoiceInput = z.input<typeof invoiceSchema>;
export type InvoiceValues = z.output<typeof invoiceSchema>;

export const subscriptionSchema = z
  .object({
    ...common,
    interval: z.enum(["week", "month", "year"]),
    intervalCount: z.number().int().min(1).max(12).default(1),
    collection: z.enum(["send_invoice", "charge_automatically"]),
    dueDays: z.number().int().min(1).max(90).default(7),
    startDate: z.string().optional(),
    trialDays: z.number().int().min(0).max(365).optional(),
    /** Stop after this many billing cycles; blank = until cancelled. */
    cycles: z.number().int().min(1).max(120).optional(),
  })
  .superRefine((value, ctx) => {
    if (value.startDate) {
      const t = new Date(value.startDate).getTime();
      if (Number.isNaN(t) || t <= Date.now()) {
        ctx.addIssue({ code: "custom", path: ["startDate"], message: "Start date must be in the future." });
      }
      if (value.trialDays) {
        ctx.addIssue({ code: "custom", path: ["trialDays"], message: "Use either a start date or a free trial, not both." });
      }
    }
  });
export type SubscriptionInput = z.input<typeof subscriptionSchema>;
export type SubscriptionValues = z.output<typeof subscriptionSchema>;

export const subscriptionActionSchema = z.object({
  action: z.enum(["pause", "resume", "cancel_now", "cancel_at_period_end", "keep"]),
});

export const refundSchema = z.object({
  /** Major units; omit for a full refund. */
  amount: z.number().positive().optional(),
});

export const couponSchema = z
  .object({
    name: z.string().trim().min(1, "Give the discount a name.").max(80),
    kind: z.enum(["percent", "amount"]),
    percentOff: z.number().min(1).max(100).optional(),
    amountOff: z.number().positive().optional(),
    currency: currency.optional(),
    duration: z.enum(["once", "forever", "repeating"]),
    months: z.number().int().min(1).max(36).optional(),
    code: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9_-]{3,30}$/, "Codes use 3-30 letters, numbers, - or _.")
      .optional()
      .or(z.literal("").transform(() => undefined)),
  })
  .superRefine((v, ctx) => {
    if (v.kind === "percent" && !v.percentOff) ctx.addIssue({ code: "custom", path: ["percentOff"], message: "Enter a percentage." });
    if (v.kind === "amount" && (!v.amountOff || !v.currency)) {
      ctx.addIssue({ code: "custom", path: ["amountOff"], message: "Enter an amount and currency." });
    }
    if (v.duration === "repeating" && !v.months) ctx.addIssue({ code: "custom", path: ["months"], message: "Enter how many months." });
  });
export type CouponInput = z.input<typeof couponSchema>;

export const taxRateSchema = z.object({
  displayName: z.string().trim().min(1, "Enter a name, e.g. VAT.").max(40),
  percentage: z.number().min(0).max(100),
  inclusive: z.boolean().default(false),
});

export const paymentLinkSchema = z.object({
  currency,
  items: z.array(lineItemSchema).min(1).max(10),
  recurringInterval: z.enum(["week", "month", "year"]).optional(),
});

export const quoteSchema = z.object({
  clientId: z.string().uuid("Choose a client."),
  currency,
  items: z.array(lineItemSchema).min(1).max(50),
  validDays: z.number().int().min(1).max(180).default(14),
  memo: optionalText(1000),
  requestId: z.string().uuid(),
});
export type QuoteInput = z.input<typeof quoteSchema>;

export const quoteActionSchema = z.object({ action: z.enum(["accept", "cancel"]) });
