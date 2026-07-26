/**
 * Enterprise AI Marketplace — monetization engine.
 */

import { EamErrorCode, type IEamMonetizationEngine } from "@/types/enterprise-ai-marketplace";
import type { EamCoupon } from "@/types/enterprise-ai-marketplace";

import { eamFailure, eamSuccess } from "../utils/eam.utils";

export function createEamMonetizationEngine(): IEamMonetizationEngine {
  return {
    computePlatformFee(amountCents, feePct) {
      return Math.round(amountCents * (feePct / 100));
    },

    computeRevenueShare(amountCents, sellerSharePct) {
      const seller = Math.round(amountCents * (sellerSharePct / 100));
      return { platform: amountCents - seller, seller };
    },

    validateCoupon(code, listingId, amountCents) {
      void code;
      void listingId;
      void amountCents;
      return eamFailure({ code: EamErrorCode.NOT_IMPLEMENTED, message: "Coupon validation requires store lookup" });
    },
  };
}

export function applyCouponDiscount(coupon: EamCoupon, amountCents: number): number {
  if (!coupon.isActive) return 0;
  if (coupon.maxRedemptions && coupon.redemptionCount >= coupon.maxRedemptions) return 0;
  if (coupon.discountType === "percentage") {
    return Math.round(amountCents * (coupon.discountValue / 100));
  }
  return Math.min(coupon.discountValue, amountCents);
}

export function validateCouponWithStore(
  coupon: EamCoupon | null,
  listingId: string,
  amountCents: number
) {
  if (!coupon) {
    return eamFailure({ code: EamErrorCode.NOT_FOUND, message: "Coupon not found" });
  }
  if (!coupon.isActive) {
    return eamFailure({ code: EamErrorCode.VALIDATION_FAILED, message: "Coupon is inactive" });
  }
  if (coupon.listingIds.length > 0 && !coupon.listingIds.includes(listingId)) {
    return eamFailure({ code: EamErrorCode.VALIDATION_FAILED, message: "Coupon not valid for this listing" });
  }
  return eamSuccess({ discountCents: applyCouponDiscount(coupon, amountCents) });
}
