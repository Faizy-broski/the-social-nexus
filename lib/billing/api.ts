import "server-only";
import { NextResponse } from "next/server";
import Stripe from "stripe";
import { requireAdminSession } from "@/lib/auth/require-session";
import { StripeNotConfiguredError, stripeErrorMessage } from "@/lib/stripe";

/** Shared guard for every /api/admin/billing handler: admin session check plus
 *  uniform error mapping, so routes only contain the happy path. */
export async function withAdmin(handler: () => Promise<Response>, tag: string) {
  if (!(await requireAdminSession())) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }
  try {
    return await handler();
  } catch (error) {
    return fail(error, tag);
  }
}

export class HttpError extends Error {
  constructor(
    message: string,
    public status = 400,
  ) {
    super(message);
  }
}

export function fail(error: unknown, tag: string) {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  if (error instanceof StripeNotConfiguredError) {
    return NextResponse.json({ error: error.message, code: "stripe_not_configured" }, { status: 503 });
  }
  console.error(`[api/admin/billing/${tag}]`, error);
  if (error instanceof Stripe.errors.StripeError) {
    const status = error.type === "StripeInvalidRequestError" || error.type === "StripeCardError" ? 400 : 502;
    return NextResponse.json({ error: stripeErrorMessage(error) }, { status });
  }
  const detail = error instanceof Error ? error.message : "";
  return NextResponse.json({ error: `Something went wrong${detail ? `: ${detail}` : ""}. Please try again.` }, { status: 502 });
}

export async function readJson(request: Request) {
  return request.json().catch(() => null);
}
