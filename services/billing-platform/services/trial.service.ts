/**
 * Enterprise Billing Platform — trial service.
 */

import type { IBillingStore, ISubscriptionEngine, ITrialService } from "@/types/billing-platform";
import { BillingErrorCode } from "@/types/billing-platform";

import { createTrial } from "../factory/billing.factory";
import { createServiceError, failure, notFound, nowIso, success } from "../utils/billing.utils";

type TrialServiceDeps = {
  store: IBillingStore;
  subscriptionEngine: ISubscriptionEngine;
  defaultTrialDays?: number;
};

export function createTrialService(deps: TrialServiceDeps): ITrialService {
  const { store, subscriptionEngine, defaultTrialDays = 14 } = deps;

  return {
    async isEligible(customerId) {
      const existingTrial = await store.trials.findByCustomerId(customerId);
      const existingSub = await store.subscriptions.findByCustomerId(customerId);
      return success(!existingTrial && !existingSub);
    },

    async start(customerId, planId) {
      const eligible = await this.isEligible(customerId);
      if (!eligible.success) return eligible as never;
      if (!eligible.data) {
        return failure(createServiceError(BillingErrorCode.TRIAL_NOT_ELIGIBLE, "Customer not eligible for trial"));
      }

      const plan = await store.plans.findById(planId);
      if (!plan) return notFound("Plan", planId);

      const trialDays = plan.trialDays ?? defaultTrialDays;
      const subResult = await subscriptionEngine.createWithTrial(customerId, planId, trialDays);
      if (!subResult.success) return subResult;

      const trial = createTrial(customerId, subResult.data.id, planId, trialDays);
      return success(await store.trials.save(trial));
    },

    async convert(trialId) {
      const trial = await store.trials.findById(trialId);
      if (!trial) return notFound("Trial", trialId);

      const subscription = await store.subscriptions.findById(trial.subscriptionId);
      if (!subscription) return notFound("Subscription", trial.subscriptionId);

      const updated = await store.subscriptions.save({
        ...subscription,
        status: "active",
        updatedAt: nowIso(),
      });

      await store.trials.save({ ...trial, convertedAt: nowIso(), updatedAt: nowIso() });
      return success(updated);
    },

    async cancel(trialId) {
      const trial = await store.trials.findById(trialId);
      if (!trial) return notFound("Trial", trialId);

      return success(await store.trials.save({ ...trial, canceledAt: nowIso(), updatedAt: nowIso() }));
    },
  };
}
