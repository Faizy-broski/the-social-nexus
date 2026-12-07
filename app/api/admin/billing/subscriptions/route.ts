import { NextResponse } from "next/server";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { subscriptionSchema } from "@/lib/validations/billing";
import { createSubscription } from "@/lib/billing/service";

export async function POST(request: Request) {
  return withAdmin(async () => {
    const parsed = subscriptionSchema.safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError(parsed.error.issues[0]?.message ?? "Invalid data.");
    const sub = await createSubscription(parsed.data, "Admin");
    return NextResponse.json({ item: { id: sub.id, status: sub.status } }, { status: 201 });
  }, "subscriptions");
}
