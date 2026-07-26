/**
 * Enterprise Billing Platform — coupon service.
 */

import type { IBillingStore, ICouponEngine, ICouponService } from "@/types/billing-platform";

import { createCoupon } from "../factory/billing.factory";
import { generateEntityId, notFound, nowIso, success } from "../utils/billing.utils";

type CouponServiceDeps = {
  store: IBillingStore;
  engine: ICouponEngine;
};

export function createCouponService(deps: CouponServiceDeps): ICouponService {
  const { store, engine } = deps;

  return {
    async create(input) {
      const coupon = createCoupon(input);
      return success(await store.coupons.save(coupon));
    },

    async validate(code, planTier) {
      const coupon = await store.coupons.findByCode(code);
      if (!coupon) return notFound("Coupon", code);

      const validation = engine.validateCoupon(coupon, planTier);
      if (!validation.success) return validation as never;

      return success(coupon);
    },

    async redeem(code, customerId, subscriptionId) {
      const coupon = await store.coupons.findByCode(code);
      if (!coupon) return notFound("Coupon", code);

      const validation = engine.validateCoupon(coupon);
      if (!validation.success) return validation as never;

      const discountAmount = engine.computeDiscountAmount(coupon, { amount: 100, currency: "USD" });
      const now = nowIso();

      await store.coupons.save({
        ...coupon,
        redemptionCount: coupon.redemptionCount + 1,
        updatedAt: now,
      });

      const discount = await store.discounts.save({
        id: generateEntityId(),
        couponId: coupon.id,
        customerId,
        subscriptionId: subscriptionId ?? null,
        invoiceId: null,
        amount: discountAmount,
        appliedAt: now,
        createdAt: now,
        updatedAt: now,
      });

      return success(discount);
    },

    async list(query) {
      return success(await store.coupons.list(query));
    },
  };
}
