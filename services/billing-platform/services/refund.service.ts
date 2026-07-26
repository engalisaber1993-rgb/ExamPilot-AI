/**
 * Enterprise Billing Platform — refund service.
 */

import type {
  IBillingStore,
  IPaymentAdapterRegistry,
  IRefundService,
  Money,
} from "@/types/billing-platform";
import { BillingErrorCode, BillingEventType, RefundStatus } from "@/types/billing-platform";

import type { createBillingEventBus } from "../events/billing-event-bus";
import {
  createServiceError,
  failure,
  generateEntityId,
  generateEventId,
  notFound,
  nowIso,
  success,
} from "../utils/billing.utils";

type RefundServiceDeps = {
  store: IBillingStore;
  paymentRegistry: IPaymentAdapterRegistry;
  eventBus?: ReturnType<typeof createBillingEventBus>;
};

export function createRefundService(deps: RefundServiceDeps): IRefundService {
  const { store, paymentRegistry, eventBus } = deps;

  return {
    async issue(paymentId, amount, reason) {
      const payment = await store.payments.findById(paymentId);
      if (!payment) return notFound("Payment", paymentId);

      if (amount.amount > payment.amount.amount) {
        return failure(createServiceError(BillingErrorCode.REFUND_EXCEEDS_PAYMENT, "Refund exceeds payment amount"));
      }

      let providerRef = payment.providerRef;
      if (payment.providerRef) {
        const adapter = paymentRegistry.get(payment.provider);
        const refundResult = await adapter?.issueRefund({
          paymentExternalId: payment.providerRef.externalId,
          amount,
          reason,
        });
        if (refundResult?.success) {
          providerRef = refundResult.data.providerRef;
        }
      }

      const refund = await store.refunds.save({
        id: generateEntityId(),
        paymentId,
        customerId: payment.customerId,
        amount,
        status: RefundStatus.SUCCEEDED,
        reason,
        providerRef: providerRef ?? null,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.REFUND_ISSUED,
        timestamp: nowIso(),
        customerId: payment.customerId,
        refundId: refund.id,
        paymentId,
        amount,
      });

      return success(refund);
    },

    async getById(refundId) {
      const refund = await store.refunds.findById(refundId);
      if (!refund) return notFound("Refund", refundId);
      return success(refund);
    },

    async list(query) {
      return success(await store.refunds.list(query));
    },
  };
}
