/**
 * Enterprise Billing Platform — stub payment adapter.
 * Interface contract only — no real gateway calls.
 */

import type {
  BillingServiceResult,
  CreatePaymentIntentInput,
  IPaymentAdapter,
  PaymentIntentResult,
  PaymentMethodType,
  PaymentProvider,
  ProviderRefundInput,
  ProviderRefundResult,
  ProviderSubscriptionInput,
  ProviderSubscriptionResult,
} from "@/types/billing-platform";
import { PaymentMethodType as MethodType, PaymentStatus } from "@/types/billing-platform";

import { generateEntityId, success } from "../../utils/billing.utils";

const PROVIDER_METHODS: Record<PaymentProvider, PaymentMethodType[]> = {
  stripe: [MethodType.CARD, MethodType.WALLET],
  paddle: [MethodType.CARD, MethodType.PAYPAL],
  moyasar: [MethodType.CARD, MethodType.MOBILE_PAY],
  paytabs: [MethodType.CARD, MethodType.MOBILE_PAY],
  stc_pay: [MethodType.MOBILE_PAY, MethodType.WALLET],
  apple_pay: [MethodType.MOBILE_PAY, MethodType.WALLET],
  google_pay: [MethodType.MOBILE_PAY, MethodType.WALLET],
  mada: [MethodType.CARD],
  visa: [MethodType.CARD],
  mastercard: [MethodType.CARD],
  paypal: [MethodType.PAYPAL],
};

export function createStubPaymentAdapter(providerId: PaymentProvider): IPaymentAdapter {
  return {
    providerId,
    supportedMethods: PROVIDER_METHODS[providerId] ?? [MethodType.CARD],

    isAvailable(): boolean {
      return true;
    },

    async createPaymentIntent(
      input: CreatePaymentIntentInput
    ): Promise<BillingServiceResult<PaymentIntentResult>> {
      return success({
        providerRef: {
          provider: providerId,
          externalId: `stub_pi_${generateEntityId()}`,
        },
        status: PaymentStatus.REQUIRES_ACTION,
        clientSecret: `stub_secret_${generateEntityId()}`,
      });
    },

    async capturePayment(externalPaymentId: string): Promise<BillingServiceResult<PaymentIntentResult>> {
      return success({
        providerRef: { provider: providerId, externalId: externalPaymentId },
        status: PaymentStatus.SUCCEEDED,
      });
    },

    async cancelPayment(_externalPaymentId: string): Promise<BillingServiceResult<void>> {
      return success(undefined);
    },

    async createSubscription(
      input: ProviderSubscriptionInput
    ): Promise<BillingServiceResult<ProviderSubscriptionResult>> {
      const end = new Date();
      end.setMonth(end.getMonth() + 1);
      return success({
        providerRef: {
          provider: providerId,
          externalId: `stub_sub_${generateEntityId()}`,
          externalCustomerId: input.customerId,
        },
        currentPeriodEnd: end.toISOString(),
        status: "active",
      });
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
      return success({
        providerRef: {
          provider: providerId,
          externalId: `stub_ref_${generateEntityId()}`,
        },
        status: "succeeded",
        amount: input.amount,
      });
    },

    async getHealth() {
      return { healthy: true, latencyMs: 0, message: "Stub adapter — no gateway connected" };
    },
  };
}
