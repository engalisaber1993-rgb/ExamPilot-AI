/**
 * Enterprise Billing Platform — coupon engine.
 */

import type { Coupon, ICouponEngine, Plan } from "@/types/billing-platform";
import { BillingErrorCode, DiscountType } from "@/types/billing-platform";

import { createMoney, createServiceError, failure, success } from "../utils/billing.utils";

export function createCouponEngine(): ICouponEngine {
  return {
    validateCoupon(coupon, planTier) {
      const now = new Date();

      if (!coupon.isActive) {
        return failure(createServiceError(BillingErrorCode.COUPON_INVALID, "Coupon is inactive"));
      }

      if (coupon.validFrom && new Date(coupon.validFrom) > now) {
        return failure(createServiceError(BillingErrorCode.COUPON_INVALID, "Coupon not yet valid"));
      }

      if (coupon.validUntil && new Date(coupon.validUntil) < now) {
        return failure(createServiceError(BillingErrorCode.COUPON_EXPIRED, "Coupon has expired"));
      }

      if (coupon.maxRedemptions && coupon.redemptionCount >= coupon.maxRedemptions) {
        return failure(createServiceError(BillingErrorCode.COUPON_EXHAUSTED, "Coupon redemption limit reached"));
      }

      if (planTier && coupon.applicablePlanTiers?.length) {
        if (!coupon.applicablePlanTiers.includes(planTier)) {
          return failure(createServiceError(BillingErrorCode.COUPON_INVALID, "Coupon not applicable to this plan"));
        }
      }

      return success(undefined);
    },

    computeDiscountAmount(coupon, subtotal) {
      switch (coupon.discountType) {
        case DiscountType.PERCENTAGE:
          return createMoney(
            subtotal.amount * (coupon.discountValue / 100),
            subtotal.currency
          );
        case DiscountType.FIXED_AMOUNT:
          return createMoney(
            Math.min(coupon.discountValue, subtotal.amount),
            subtotal.currency
          );
        case DiscountType.FREE_TRIAL:
          return zeroMoney(subtotal.currency);
        default:
          return zeroMoney(subtotal.currency);
      }
    },
  };
}

function zeroMoney(currency: import("@/types/billing-platform").Money["currency"]) {
  return createMoney(0, currency);
}
