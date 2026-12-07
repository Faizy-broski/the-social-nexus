/** Friendly labels for Stripe's invoice states so agents never see jargon. */
export type InvoiceLabel = "Draft" | "Sent" | "Paid" | "Overdue" | "Void" | "Written off";

type Tone = "neutral" | "info" | "success" | "danger" | "muted";

export function invoiceStatus(
  status: string,
  dueDate: string | null,
  now = Date.now(),
): { label: InvoiceLabel; tone: Tone } {
  switch (status) {
    case "draft":
      return { label: "Draft", tone: "neutral" };
    case "paid":
      return { label: "Paid", tone: "success" };
    case "void":
      return { label: "Void", tone: "muted" };
    case "uncollectible":
      return { label: "Written off", tone: "muted" };
    default: // open
      return dueDate && new Date(dueDate).getTime() < now
        ? { label: "Overdue", tone: "danger" }
        : { label: "Sent", tone: "info" };
  }
}

export const TONE_CLASS: Record<Tone, string> = {
  neutral: "bg-muted text-muted-foreground",
  info: "bg-sky-100 text-sky-800",
  success: "bg-emerald-100 text-emerald-800",
  danger: "bg-red-100 text-red-800",
  muted: "bg-zinc-100 text-zinc-500 line-through decoration-zinc-400",
};

export function subscriptionStatus(status: string, paused: boolean, cancelAtPeriodEnd: boolean): { label: string; tone: Tone } {
  if (paused) return { label: "Paused", tone: "neutral" };
  if (status === "canceled") return { label: "Cancelled", tone: "muted" };
  if (cancelAtPeriodEnd) return { label: "Ends at period end", tone: "neutral" };
  switch (status) {
    case "active":
      return { label: "Active", tone: "success" };
    case "trialing":
      return { label: "Trial", tone: "info" };
    case "past_due":
    case "unpaid":
      return { label: "Payment overdue", tone: "danger" };
    case "incomplete":
      return { label: "Awaiting payment", tone: "info" };
    default:
      return { label: status, tone: "neutral" };
  }
}
