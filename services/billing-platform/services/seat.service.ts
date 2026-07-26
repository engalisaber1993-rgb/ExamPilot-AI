/**
 * Enterprise Billing Platform — seat management service.
 */

import type { IBillingStore, ISeatService } from "@/types/billing-platform";
import { BillingErrorCode } from "@/types/billing-platform";

import { createSeat } from "../factory/billing.factory";
import { createServiceError, failure, notFound, nowIso, success } from "../utils/billing.utils";

export function createSeatService(store: IBillingStore): ISeatService {
  return {
    async assign(subscriptionId, userId, email, role = "member") {
      const subscription = await store.subscriptions.findById(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      const plan = await store.plans.findById(subscription.planId);
      const activeCount = await store.seats.countActive(subscriptionId);
      const limit = plan?.seatLimit ?? subscription.quantity;

      if (activeCount >= limit) {
        return failure(createServiceError(BillingErrorCode.SEAT_LIMIT_EXCEEDED, "Seat limit exceeded"));
      }

      const seat = createSeat(subscriptionId, userId, email, role);
      return success(await store.seats.save(seat));
    },

    async revoke(seatId) {
      const seat = await store.seats.findById(seatId);
      if (!seat) return notFound("Seat", seatId);

      return success(
        await store.seats.save({ ...seat, revokedAt: nowIso() })
      );
    },

    async list(query) {
      return success(await store.seats.list(query));
    },

    async getAvailableCount(subscriptionId) {
      const subscription = await store.subscriptions.findById(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      const plan = await store.plans.findById(subscription.planId);
      const activeCount = await store.seats.countActive(subscriptionId);
      const limit = plan?.seatLimit ?? subscription.quantity;

      return success(Math.max(0, limit - activeCount));
    },
  };
}
