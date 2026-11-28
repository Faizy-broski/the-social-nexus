import { NextResponse } from "next/server";

import { restaurantDemoSchema } from "@/lib/validations/restaurant-demo";
import { saveLead } from "@/lib/leads";
import { sendFormEmail } from "@/lib/email";
import { restaurantDemoEmailTemplate } from "@/lib/email-templates";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = restaurantDemoSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please check the form and try again." },
      { status: 400 },
    );
  }

  const data = parsed.data;

  try {
    await saveLead({
      source: "restaurant_demo",
      name: data.name,
      email: data.email,
      phone: data.phone,
      company: data.restaurant,
      message: data.message || null,
      payload: data,
    });
  } catch (error) {
    console.error("[api/restaurant-demo] failed to save submission:", error);
    return NextResponse.json(
      { error: "Failed to send your request. Please try again shortly." },
      { status: 502 },
    );
  }

  try {
    await sendFormEmail({
      subject: `New demo request from ${data.restaurant}`,
      replyTo: data.email,
      html: restaurantDemoEmailTemplate(data),
    });
  } catch (error) {
    // The lead is already saved, so a mail outage shouldn't fail the visitor.
    console.error("[api/restaurant-demo] failed to send notification email:", error);
  }

  return NextResponse.json({ ok: true });
}
