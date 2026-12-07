import { NextResponse } from "next/server";
import { z } from "zod";
import { HttpError, readJson, withAdmin } from "@/lib/billing/api";
import { getStripe, siteUrl } from "@/lib/stripe";
import { ensureStripeCustomer, getClient } from "@/lib/billing/service";

/** Link where a client updates their card and sees their invoices. */
export async function POST(request: Request) {
  return withAdmin(async () => {
    const parsed = z.object({ clientId: z.string().uuid() }).safeParse(await readJson(request));
    if (!parsed.success) throw new HttpError("Choose a client.");
    const client = await getClient(parsed.data.clientId);
    const customer = await ensureStripeCustomer(client);
    const session = await getStripe().billingPortal.sessions.create({ customer, return_url: siteUrl() });
    return NextResponse.json({ url: session.url });
  }, "portal");
}
