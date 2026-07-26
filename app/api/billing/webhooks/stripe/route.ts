import { createHmac } from "crypto";
import { NextResponse } from "next/server";

import { logger } from "@/lib/observability/logger";

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!webhookSecret) {
    return NextResponse.json({ error: "Webhook secret not configured" }, { status: 503 });
  }

  try {
    const body = await request.text();
    const signature = request.headers.get("stripe-signature");

    if (!signature) {
      return NextResponse.json({ error: "Missing stripe-signature header" }, { status: 400 });
    }

    const event = parseStripeEvent(body, signature, webhookSecret);
    if (!event) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    logger.info("Stripe webhook received", { type: event.type, id: event.id });

    switch (event.type) {
      case "payment_intent.succeeded":
        await handlePaymentSucceeded(event.data.object as StripePaymentIntent);
        break;
      case "payment_intent.payment_failed":
        await handlePaymentFailed(event.data.object as StripePaymentIntent);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
        await handleSubscriptionUpdated(event.data.object as StripeSubscription);
        break;
      case "customer.subscription.deleted":
        await handleSubscriptionDeleted(event.data.object as StripeSubscription);
        break;
      case "invoice.paid":
        await handleInvoicePaid(event.data.object as StripeInvoice);
        break;
      default:
        logger.debug("Unhandled Stripe event", { type: event.type });
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    logger.error("Stripe webhook error", {}, error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}

type StripeEvent = {
  id: string;
  type: string;
  data: { object: Record<string, unknown> };
};

type StripePaymentIntent = {
  id: string;
  metadata?: Record<string, string>;
  amount: number;
  currency: string;
};

type StripeSubscription = {
  id: string;
  customer: string;
  status: string;
  current_period_end: number;
  metadata?: Record<string, string>;
};

type StripeInvoice = {
  id: string;
  customer: string;
  amount_paid: number;
  currency: string;
  subscription?: string;
};

function parseStripeEvent(body: string, signature: string, secret: string): StripeEvent | null {
  try {
    const elements = signature.split(",");
    const timestamp = elements.find((e) => e.startsWith("t="))?.slice(2);
    const sig = elements.find((e) => e.startsWith("v1="))?.slice(3);

    if (!timestamp || !sig) return null;

    const payload = `${timestamp}.${body}`;
    const expected = createHmac("sha256", secret).update(payload).digest("hex");

    if (expected !== sig) return null;

    return JSON.parse(body) as StripeEvent;
  } catch {
    return null;
  }
}

async function handlePaymentSucceeded(intent: StripePaymentIntent): Promise<void> {
  logger.info("Payment succeeded", { paymentIntentId: intent.id, amount: intent.amount });
}

async function handlePaymentFailed(intent: StripePaymentIntent): Promise<void> {
  logger.warn("Payment failed", { paymentIntentId: intent.id });
}

async function handleSubscriptionUpdated(sub: StripeSubscription): Promise<void> {
  logger.info("Subscription updated", {
    subscriptionId: sub.id,
    status: sub.status,
    customerId: sub.customer,
  });
}

async function handleSubscriptionDeleted(sub: StripeSubscription): Promise<void> {
  logger.info("Subscription deleted", { subscriptionId: sub.id, customerId: sub.customer });
}

async function handleInvoicePaid(invoice: StripeInvoice): Promise<void> {
  logger.info("Invoice paid", {
    invoiceId: invoice.id,
    amount: invoice.amount_paid,
    currency: invoice.currency,
  });
}
