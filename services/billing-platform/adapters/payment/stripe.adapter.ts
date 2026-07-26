/**
 * Stripe payment adapter — production billing integration.
 */

import type {
  BillingServiceResult,
  CreatePaymentIntentInput,
  IPaymentAdapter,
  PaymentIntentResult,
  PaymentMethodType,
  ProviderRefundInput,
  ProviderRefundResult,
  ProviderSubscriptionInput,
  ProviderSubscriptionResult,
} from "@/types/billing-platform";
import {
  PaymentMethodType as MethodType,
  PaymentProvider,
  PaymentStatus,
} from "@/types/billing-platform";

import { generateEntityId, success } from "../../utils/billing.utils";

const STRIPE_API = "https://api.stripe.com/v1";

function getStripeKey(): string | undefined {
  return process.env.STRIPE_SECRET_KEY;
}

async function stripeRequest<T>(
  method: string,
  path: string,
  body?: Record<string, string>
): Promise<T> {
  const key = getStripeKey();
  if (!key) throw new Error("STRIPE_SECRET_KEY not configured");

  const params = body ? new URLSearchParams(body).toString() : undefined;

  const response = await fetch(`${STRIPE_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params,
  });

  const data = (await response.json()) as T & { error?: { message: string } };
  if (!response.ok) {
    throw new Error(data.error?.message ?? `Stripe API error (${response.status})`);
  }
  return data;
}

function toStripeAmount(money: { amount: number; currency: string }): string {
  const zeroDecimal = ["jpy", "krw", "vnd"].includes(money.currency.toLowerCase());
  return String(zeroDecimal ? Math.round(money.amount) : Math.round(money.amount * 100));
}

export function createStripePaymentAdapter(): IPaymentAdapter {
  return {
    providerId: PaymentProvider.STRIPE,
    supportedMethods: [MethodType.CARD, MethodType.WALLET],

    isAvailable(): boolean {
      return !!getStripeKey();
    },

    async createPaymentIntent(
      input: CreatePaymentIntentInput
    ): Promise<BillingServiceResult<PaymentIntentResult>> {
      try {
        const intent = await stripeRequest<{
          id: string;
          status: string;
          client_secret: string;
        }>("POST", "/payment_intents", {
          amount: toStripeAmount(input.amount),
          currency: input.amount.currency.toLowerCase(),
          customer: input.customerId,
          description: input.description ?? "",
          "metadata[exampilot_customer_id]": input.customerId,
        });

        const statusMap: Record<string, PaymentStatus> = {
          requires_payment_method: PaymentStatus.REQUIRES_ACTION,
          requires_confirmation: PaymentStatus.REQUIRES_ACTION,
          requires_action: PaymentStatus.REQUIRES_ACTION,
          processing: PaymentStatus.PROCESSING,
          succeeded: PaymentStatus.SUCCEEDED,
          canceled: PaymentStatus.CANCELED,
        };

        return success({
          providerRef: { provider: PaymentProvider.STRIPE, externalId: intent.id },
          status: statusMap[intent.status] ?? PaymentStatus.PENDING,
          clientSecret: intent.client_secret,
        });
      } catch (error) {
        return {
          success: false,
          error: {
            code: "STRIPE_ERROR",
            message: error instanceof Error ? error.message : "Stripe payment failed",
          },
        };
      }
    },

    async capturePayment(externalPaymentId: string): Promise<BillingServiceResult<PaymentIntentResult>> {
      try {
        const intent = await stripeRequest<{ id: string; status: string }>(
          "POST",
          `/payment_intents/${externalPaymentId}/capture`
        );
        return success({
          providerRef: { provider: PaymentProvider.STRIPE, externalId: intent.id },
          status: PaymentStatus.SUCCEEDED,
        });
      } catch (error) {
        return {
          success: false,
          error: {
            code: "STRIPE_ERROR",
            message: error instanceof Error ? error.message : "Stripe capture failed",
          },
        };
      }
    },

    async cancelPayment(externalPaymentId: string): Promise<BillingServiceResult<void>> {
      try {
        await stripeRequest("POST", `/payment_intents/${externalPaymentId}/cancel`);
        return success(undefined);
      } catch (error) {
        return {
          success: false,
          error: {
            code: "STRIPE_ERROR",
            message: error instanceof Error ? error.message : "Stripe cancel failed",
          },
        };
      }
    },

    async createSubscription(
      input: ProviderSubscriptionInput
    ): Promise<BillingServiceResult<ProviderSubscriptionResult>> {
      try {
        const sub = await stripeRequest<{
          id: string;
          status: string;
          current_period_end: number;
        }>("POST", "/subscriptions", {
          customer: input.customerId,
          "items[0][price]": input.planExternalId,
          "metadata[exampilot_customer_id]": input.customerId,
          ...(input.trialDays ? { trial_period_days: String(input.trialDays) } : {}),
        });

        return success({
          providerRef: {
            provider: PaymentProvider.STRIPE,
            externalId: sub.id,
            externalCustomerId: input.customerId,
          },
          currentPeriodEnd: new Date(sub.current_period_end * 1000).toISOString(),
          status: sub.status,
        });
      } catch (error) {
        return {
          success: false,
          error: {
            code: "STRIPE_ERROR",
            message: error instanceof Error ? error.message : "Stripe subscription failed",
          },
        };
      }
    },

    async cancelSubscription(
      externalSubscriptionId: string,
      atPeriodEnd = true
    ): Promise<BillingServiceResult<void>> {
      try {
        if (atPeriodEnd) {
          await stripeRequest("POST", `/subscriptions/${externalSubscriptionId}`, {
            cancel_at_period_end: "true",
          });
        } else {
          await stripeRequest("DELETE", `/subscriptions/${externalSubscriptionId}`);
        }
        return success(undefined);
      } catch (error) {
        return {
          success: false,
          error: {
            code: "STRIPE_ERROR",
            message: error instanceof Error ? error.message : "Stripe cancel subscription failed",
          },
        };
      }
    },

    async pauseSubscription(_externalSubscriptionId: string): Promise<BillingServiceResult<void>> {
      return {
        success: false,
        error: { code: "NOT_SUPPORTED", message: "Stripe pause requires billing portal" },
      };
    },

    async resumeSubscription(_externalSubscriptionId: string): Promise<BillingServiceResult<void>> {
      return {
        success: false,
        error: { code: "NOT_SUPPORTED", message: "Stripe resume requires billing portal" },
      };
    },

    async issueRefund(input: ProviderRefundInput): Promise<BillingServiceResult<ProviderRefundResult>> {
      try {
        const refund = await stripeRequest<{ id: string; status: string; amount: number }>(
          "POST",
          "/refunds",
          {
            payment_intent: input.paymentExternalId,
            amount: toStripeAmount(input.amount),
          }
        );

        return success({
          providerRef: { provider: PaymentProvider.STRIPE, externalId: refund.id },
          status: refund.status,
          amount: input.amount,
        });
      } catch (error) {
        return {
          success: false,
          error: {
            code: "STRIPE_ERROR",
            message: error instanceof Error ? error.message : "Stripe refund failed",
          },
        };
      }
    },

    async getHealth() {
      const start = Date.now();
      if (!getStripeKey()) {
        return { healthy: false, latencyMs: 0, message: "STRIPE_SECRET_KEY not configured" };
      }
      try {
        await stripeRequest("GET", "/balance");
        return { healthy: true, latencyMs: Date.now() - start, message: "Stripe connected" };
      } catch (error) {
        return {
          healthy: false,
          latencyMs: Date.now() - start,
          message: error instanceof Error ? error.message : "Stripe health check failed",
        };
      }
    },
  };
}

export const stripePaymentAdapter = createStripePaymentAdapter();
