import { NextResponse } from "next/server";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { subscriptionActionSchema } from "@/lib/validations/billing";
import { getStripe } from "@/lib/stripe";
import { upsertSubscription } from "@/lib/billing/sync";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return withAdmin(async () => {
    const { id } = await params;
    const parsed = subscriptionActionSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError("Unknown action.");
    const stripe = getStripe();

    switch (parsed.data.action) {
      case "pause":
        // Keep the subscription but stop invoicing; clients aren't billed while paused.
        await upsertSubscription(await stripe.subscriptions.update(id, { pause_collection: { behavior: "void" } }));
        break;
      case "resume":
        await upsertSubscription(await stripe.subscriptions.update(id, { pause_collection: "" }));
        break;
      case "cancel_at_period_end":
        await upsertSubscription(await stripe.subscriptions.update(id, { cancel_at_period_end: true }));
        break;
      case "keep":
        await upsertSubscription(await stripe.subscriptions.update(id, { cancel_at_period_end: false }));
        break;
      case "cancel_now":
        await upsertSubscription(await stripe.subscriptions.cancel(id));
        break;
    }
    return NextResponse.json({ ok: true });
  }, "subscriptions/[id]");
}
