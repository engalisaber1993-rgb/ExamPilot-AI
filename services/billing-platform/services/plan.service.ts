/**
 * Enterprise Billing Platform — plan service.
 */

import type { IBillingStore, IPlanService } from "@/types/billing-platform";

import { createPlan } from "../factory/billing.factory";
import { notFound, nowIso, success } from "../utils/billing.utils";

export function createPlanService(store: IBillingStore): IPlanService {
  return {
    async create(input) {
      const plan = createPlan(input);
      return success(await store.plans.save(plan));
    },

    async update(planId, patch) {
      const existing = await store.plans.findById(planId);
      if (!existing) return notFound("Plan", planId);
      return success(await store.plans.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },

    async getById(planId) {
      const plan = await store.plans.findById(planId);
      if (!plan) return notFound("Plan", planId);
      return success(plan);
    },

    async getByTier(tier, interval) {
      const plan = await store.plans.findByTier(tier, interval);
      if (!plan) return notFound("Plan", `${tier}/${interval}`);
      return success(plan);
    },

    async list(query) {
      return success(await store.plans.list(query));
    },

    async deactivate(planId) {
      const existing = await store.plans.findById(planId);
      if (!existing) return notFound("Plan", planId);
      return success(await store.plans.save({ ...existing, isActive: false, updatedAt: nowIso() }));
    },
  };
}
