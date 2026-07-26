/**
 * Enterprise Billing Platform — family plan service.
 */

import type { IBillingStore, IFamilyPlanService } from "@/types/billing-platform";

import { generateEntityId, notFound, nowIso, success, validationFailed } from "../utils/billing.utils";

export function createFamilyPlanService(store: IBillingStore): IFamilyPlanService {
  return {
    async create(ownerId, subscriptionId, maxMembers) {
      const now = nowIso();
      const family = await store.familyPlans.save({
        id: generateEntityId(),
        ownerId,
        subscriptionId,
        memberIds: [ownerId],
        maxMembers,
        createdAt: now,
        updatedAt: now,
      });
      return success(family);
    },

    async addMember(familyPlanId, memberId) {
      const familyPlan = await store.familyPlans.findById(familyPlanId);
      if (!familyPlan) return notFound("FamilyPlan", familyPlanId);

      if (familyPlan.memberIds.length >= familyPlan.maxMembers) {
        return validationFailed("Family plan member limit reached");
      }

      if (familyPlan.memberIds.includes(memberId)) {
        return validationFailed("Member already in family plan");
      }

      return success(
        await store.familyPlans.save({
          ...familyPlan,
          memberIds: [...familyPlan.memberIds, memberId],
          updatedAt: nowIso(),
        })
      );
    },

    async removeMember(familyPlanId, memberId) {
      const familyPlan = await store.familyPlans.findById(familyPlanId);
      if (!familyPlan) return notFound("FamilyPlan", familyPlanId);

      return success(
        await store.familyPlans.save({
          ...familyPlan,
          memberIds: familyPlan.memberIds.filter((id) => id !== memberId),
          updatedAt: nowIso(),
        })
      );
    },

    async getByOwnerId(ownerId) {
      return success(await store.familyPlans.findByOwnerId(ownerId));
    },
  };
}
