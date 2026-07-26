/**
 * Enterprise Billing Platform — discount service.
 */

import type { Coupon, IBillingStore, ICouponEngine, IDiscountService, Money } from "@/types/billing-platform";

import { generateEntityId, notFound, nowIso, success } from "../utils/billing.utils";

type DiscountServiceDeps = {
  store: IBillingStore;
  couponEngine: ICouponEngine;
};

export function createDiscountService(deps: DiscountServiceDeps): IDiscountService {
  const { store, couponEngine } = deps;

  return {
    calculateDiscount(coupon: Coupon, amount: Money): Money {
      return couponEngine.computeDiscountAmount(coupon, amount);
    },

    async apply(couponId, customerId, amount) {
      const coupon = await store.coupons.findById(couponId);
      if (!coupon) return notFound("Coupon", couponId);

      const validation = couponEngine.validateCoupon(coupon);
      if (!validation.success) return validation as never;

      const discountAmount = couponEngine.computeDiscountAmount(coupon, amount);
      const now = nowIso();

      const discount = await store.discounts.save({
        id: generateEntityId(),
        couponId,
        customerId,
        subscriptionId: null,
        invoiceId: null,
        amount: discountAmount,
        appliedAt: now,
        createdAt: now,
        updatedAt: now,
      });

      return success(discount);
    },

    async listBySubscription(subscriptionId) {
      return success(await store.discounts.findBySubscriptionId(subscriptionId));
    },
  };
}
