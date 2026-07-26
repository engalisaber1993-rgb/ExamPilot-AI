/**
 * Moyasar payment adapter — Saudi Arabia payment gateway integration.
 * Supports Mada, Visa, Mastercard, Apple Pay, STC Pay.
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

import { success } from "../../utils/billing.utils";

const MOYASAR_API = "https://api.moyasar.com/v1";

function getMoyasarKey(): string | undefined {
  return process.env.MOYASAR_SECRET_KEY;
}

async function moyasarRequest<T>(
  method: string,
  path: string,
  body?: Record<string, unknown>
): Promise<T> {
  const key = getMoyasarKey();
  if (!key) throw new Error("MOYASAR_SECRET_KEY not configured");

  const auth = Buffer.from(`${key}:`).toString("base64");

  const response = await fetch(`${MOYASAR_API}${path}`, {
    method,
    headers: {
      Authorization: `Basic ${auth}`,
      "Content-Type": "application/json",
    },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = (await response.json()) as T & { message?: string; type?: string };
  if (!response.ok) {
    throw new Error(data.message ?? `Moyasar API error (${response.status})`);
  }
  return data;
}

function toHalalas(money: { amount: number; currency: string }): number {
  return Math.round(money.amount * 100);
}

export function createMoyasarPaymentAdapter(): IPaymentAdapter {
  return {
    providerId: PaymentProvider.MOYASAR,
    supportedMethods: [MethodType.CARD, MethodType.MOBILE_PAY, MethodType.WALLET],

    isAvailable(): boolean {
      return !!getMoyasarKey();
    },

    async createPaymentIntent(
      input: CreatePaymentIntentInput
    ): Promise<BillingServiceResult<PaymentIntentResult>> {
      try {
        const payment = await moyasarRequest<{
          id: string;
          status: string;
          source: { transaction_url?: string };
        }>("POST", "/payments", {
          amount: toHalalas(input.amount),
          currency: input.amount.currency.toUpperCase(),
          description: input.description ?? "ExamPilot AI subscription",
          callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/billing/callback`,
          metadata: {
            customer_id: input.customerId,
            ...input.metadata,
          },
        });

        const statusMap: Record<string, PaymentStatus> = {
          initiated: PaymentStatus.REQUIRES_ACTION,
          paid: PaymentStatus.SUCCEEDED,
          failed: PaymentStatus.FAILED,
          authorized: PaymentStatus.PROCESSING,
          captured: PaymentStatus.SUCCEEDED,
          refunded: PaymentStatus.CANCELED,
          voided: PaymentStatus.CANCELED,
        };

        return success({
          providerRef: { provider: PaymentProvider.MOYASAR, externalId: payment.id },
          status: statusMap[payment.status] ?? PaymentStatus.PENDING,
          redirectUrl: payment.source?.transaction_url,
        });
      } catch (error) {
        return {
          success: false,
          error: {
            code: "MOYASAR_ERROR",
            message: error instanceof Error ? error.message : "Moyasar payment failed",
          },
        };
      }
    },

    async capturePayment(externalPaymentId: string): Promise<BillingServiceResult<PaymentIntentResult>> {
      try {
        const payment = await moyasarRequest<{ id: string; status: string }>(
          "POST",
          `/payments/${externalPaymentId}/capture`
        );
        return success({
          providerRef: { provider: PaymentProvider.MOYASAR, externalId: payment.id },
          status: PaymentStatus.SUCCEEDED,
        });
      } catch (error) {
        return {
          success: false,
          error: {
            code: "MOYASAR_ERROR",
            message: error instanceof Error ? error.message : "Moyasar capture failed",
          },
        };
      }
    },

    async cancelPayment(externalPaymentId: string): Promise<BillingServiceResult<void>> {
      try {
        await moyasarRequest("POST", `/payments/${externalPaymentId}/void`);
        return success(undefined);
      } catch (error) {
        return {
          success: false,
          error: {
            code: "MOYASAR_ERROR",
            message: error instanceof Error ? error.message : "Moyasar void failed",
          },
        };
      }
    },

    async createSubscription(
      input: ProviderSubscriptionInput
    ): Promise<BillingServiceResult<ProviderSubscriptionResult>> {
      // Moyasar does not have native subscriptions — use recurring payment metadata
      return {
        success: false,
        error: {
          code: "NOT_SUPPORTED",
          message: "Moyasar subscriptions require manual recurring payment setup",
        },
      };
    },

    async cancelSubscription(_externalSubscriptionId: string): Promise<BillingServiceResult<void>> {
      return success(undefined);
    },

    async pauseSubscription(_externalSubscriptionId: string): Promise<BillingServiceResult<void>> {
      return success(undefined);
    },

    async resumeSubscription(_externalSubscriptionId: string): Promise<BillingServiceResult<void>> {
      return success(undefined);
    },

    async issueRefund(input: ProviderRefundInput): Promise<BillingServiceResult<ProviderRefundResult>> {
      try {
        const refund = await moyasarRequest<{ id: string; status: string }>(
          "POST",
          `/payments/${input.paymentExternalId}/refund`,
          { amount: toHalalas(input.amount) }
        );

        return success({
          providerRef: { provider: PaymentProvider.MOYASAR, externalId: refund.id },
          status: refund.status,
          amount: input.amount,
        });
      } catch (error) {
        return {
          success: false,
          error: {
            code: "MOYASAR_ERROR",
            message: error instanceof Error ? error.message : "Moyasar refund failed",
          },
        };
      }
    },

    async getHealth() {
      const start = Date.now();
      if (!getMoyasarKey()) {
        return { healthy: false, latencyMs: 0, message: "MOYASAR_SECRET_KEY not configured" };
      }
      return { healthy: true, latencyMs: Date.now() - start, message: "Moyasar configured" };
    },
  };
}

export const moyasarPaymentAdapter = createMoyasarPaymentAdapter();
