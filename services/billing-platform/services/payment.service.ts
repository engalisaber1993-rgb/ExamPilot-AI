/**
 * Enterprise Billing Platform — payment service.
 */

import type {
  IBillingStore,
  IPaymentAdapterRegistry,
  IPaymentService,
  Money,
} from "@/types/billing-platform";
import { BillingEventType, PaymentMethodType, PaymentStatus } from "@/types/billing-platform";

import { createSucceededPaymentStub } from "../factory/billing.factory";
import type { createBillingEventBus } from "../events/billing-event-bus";
import {
  generateEntityId,
  generateEventId,
  notFound,
  nowIso,
  success,
} from "../utils/billing.utils";

type PaymentServiceDeps = {
  store: IBillingStore;
  paymentRegistry: IPaymentAdapterRegistry;
  eventBus?: ReturnType<typeof createBillingEventBus>;
};

export function createPaymentService(deps: PaymentServiceDeps): IPaymentService {
  const { store, paymentRegistry, eventBus } = deps;

  async function processPayment(
    customerId: string,
    amount: Money,
    invoiceId?: string,
    subscriptionId?: string
  ) {
    const adapter = paymentRegistry.getDefault();
    const intentResult = await adapter.createPaymentIntent({
      customerId,
      amount,
      methodType: PaymentMethodType.CARD,
    });

    if (!intentResult.success) {
      const failed = await store.payments.save({
        id: generateEntityId(),
        customerId,
        invoiceId: invoiceId ?? null,
        subscriptionId: subscriptionId ?? null,
        amount,
        status: PaymentStatus.FAILED,
        provider: adapter.providerId,
        methodType: PaymentMethodType.CARD,
        failureReason: intentResult.error.message,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.PAYMENT_FAILED,
        timestamp: nowIso(),
        customerId,
        paymentId: failed.id,
        reason: intentResult.error.message,
      });

      return success(failed);
    }

    const captureResult = await adapter.capturePayment(intentResult.data.providerRef.externalId);
    const status = captureResult.success ? PaymentStatus.SUCCEEDED : PaymentStatus.FAILED;

    const payment = await store.payments.save({
      id: generateEntityId(),
      customerId,
      invoiceId: invoiceId ?? null,
      subscriptionId: subscriptionId ?? null,
      amount,
      status,
      provider: adapter.providerId,
      methodType: PaymentMethodType.CARD,
      providerRef: intentResult.data.providerRef,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });

    if (status === PaymentStatus.SUCCEEDED) {
      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.PAYMENT_SUCCEEDED,
        timestamp: nowIso(),
        customerId,
        paymentId: payment.id,
        amount,
        invoiceId,
      });
    }

    return success(payment);
  }

  return {
    async processOneTime(customerId, amount, invoiceId) {
      return processPayment(customerId, amount, invoiceId);
    },

    async processRecurring(subscriptionId) {
      const subscription = await store.subscriptions.findById(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      const plan = await store.plans.findById(subscription.planId);
      if (!plan) return notFound("Plan", subscription.planId);

      const amount = {
        amount: plan.price.amount * subscription.quantity,
        currency: plan.price.currency,
      };

      return processPayment(subscription.customerId, amount, undefined, subscriptionId);
    },

    async getById(paymentId) {
      const payment = await store.payments.findById(paymentId);
      if (!payment) return notFound("Payment", paymentId);
      return success(payment);
    },

    async list(query) {
      return success(await store.payments.list(query));
    },
  };
}
