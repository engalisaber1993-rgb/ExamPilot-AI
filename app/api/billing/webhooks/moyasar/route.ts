import { NextResponse } from "next/server";

import { logger } from "@/lib/observability/logger";

export async function POST(request: Request) {
  const webhookSecret = process.env.MOYASAR_WEBHOOK_SECRET;

  try {
    const body = await request.text();
    const signature = request.headers.get("x-moyasar-signature");

    if (webhookSecret && signature) {
      const crypto = await import("crypto");
      const expected = crypto
        .createHmac("sha256", webhookSecret)
        .update(body)
        .digest("hex");

      if (expected !== signature) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
      }
    }

    const event = JSON.parse(body) as {
      type: string;
      data: Record<string, unknown>;
    };

    logger.info("Moyasar webhook received", { type: event.type });

    switch (event.type) {
      case "payment_paid":
        logger.info("Moyasar payment paid", { data: event.data });
        break;
      case "payment_failed":
        logger.warn("Moyasar payment failed", { data: event.data });
        break;
      case "payment_refunded":
        logger.info("Moyasar payment refunded", { data: event.data });
        break;
      default:
        logger.debug("Unhandled Moyasar event", { type: event.type });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error("Moyasar webhook error", {}, error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
