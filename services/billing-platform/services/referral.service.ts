/**
 * Enterprise Billing Platform — referral service.
 */

import type { IBillingStore, IReferralService } from "@/types/billing-platform";
import { ReferralRewardType } from "@/types/billing-platform";

import { generateEntityId, notFound, nowIso, success } from "../utils/billing.utils";

export function createReferralService(store: IBillingStore): IReferralService {
  return {
    async create(referrerId, referredCustomerId, code) {
      const now = nowIso();
      const referral = await store.referrals.save({
        id: generateEntityId(),
        referrerId,
        referredCustomerId,
        code,
        rewardType: ReferralRewardType.CREDIT,
        rewardValue: 10,
        createdAt: now,
        updatedAt: now,
      });
      return success(referral);
    },

    async reward(referralId) {
      const referral = await store.referrals.findById(referralId);
      if (!referral) return notFound("Referral", referralId);

      return success(await store.referrals.save({ ...referral, rewardedAt: nowIso(), updatedAt: nowIso() }));
    },

    async listByReferrer(referrerId) {
      return success(await store.referrals.findByReferrerId(referrerId));
    },
  };
}
