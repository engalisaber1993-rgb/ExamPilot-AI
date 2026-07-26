/**
 * Enterprise Billing Platform — subscription engine.
 * Orchestrates subscription lifecycle: trial, upgrade, downgrade, renewal, expiration.
 */

import type {
  IBillingStore,
  ISubscriptionEngine,
  Plan,
  Subscription,
} from "@/types/billing-platform";
import {
  BillingEventType,
  BillingInterval,
  PlanTier,
  SubscriptionStatus,
} from "@/types/billing-platform";

import {
  createSubscriptionForPlan,
  createTrial,
} from "../factory/billing.factory";
import {
  comparePlanTiers,
  computePeriodEnd,
  generateEventId,
  notFound,
  nowIso,
  success,
  validationFailed,
} from "../utils/billing.utils";
import type { createBillingEventBus } from "../events/billing-event-bus";

type SubscriptionEngineDeps = {
  store: IBillingStore;
  eventBus?: ReturnType<typeof createBillingEventBus>;
};

export function createSubscriptionEngine(deps: SubscriptionEngineDeps): ISubscriptionEngine {
  const { store, eventBus } = deps;

  async function getPlan(planId: string): Promise<Plan | null> {
    return store.plans.findById(planId);
  }

  async function getSubscription(subscriptionId: string): Promise<Subscription | null> {
    return store.subscriptions.findById(subscriptionId);
  }

  return {
    async createWithTrial(customerId, planId, trialDays) {
      const plan = await getPlan(planId);
      if (!plan) return notFound("Plan", planId);

      const existing = await store.subscriptions.findByCustomerId(customerId);
      if (existing) {
        return validationFailed("Customer already has an active subscription");
      }

      const subscription = createSubscriptionForPlan(customerId, plan, { trialDays });
      const saved = await store.subscriptions.save(subscription);
      const trial = createTrial(customerId, saved.id, planId, trialDays);
      await store.trials.save(trial);

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.TRIAL_STARTED,
        timestamp: nowIso(),
        customerId,
        trialId: trial.id,
        planTier: plan.tier,
        endDate: trial.endDate,
      });

      return success(saved);
    },

    async changePlan(subscriptionId, newPlanId, _prorate = true) {
      const subscription = await getSubscription(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      const newPlan = await getPlan(newPlanId);
      if (!newPlan) return notFound("Plan", newPlanId);

      const previousTier = subscription.planTier;
      const isUpgrade = comparePlanTiers(newPlan.tier, previousTier) > 0;
      const now = new Date();

      const updated: Subscription = {
        ...subscription,
        planId: newPlan.id,
        planTier: newPlan.tier,
        interval: newPlan.interval,
        currentPeriodStart: now.toISOString(),
        currentPeriodEnd: computePeriodEnd(now, newPlan.interval).toISOString(),
        autoRenew: newPlan.interval !== BillingInterval.LIFETIME,
        updatedAt: nowIso(),
      };

      const saved = await store.subscriptions.save(updated);

      await eventBus?.publish({
        eventId: generateEventId(),
        type: isUpgrade ? BillingEventType.PLAN_UPGRADED : BillingEventType.PLAN_DOWNGRADED,
        timestamp: nowIso(),
        customerId: subscription.customerId,
        subscriptionId,
        previousTier,
        newTier: newPlan.tier,
      });

      return success(saved);
    },

    async handleRenewal(subscriptionId) {
      const subscription = await getSubscription(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      if (!subscription.autoRenew) {
        return validationFailed("Subscription does not auto-renew");
      }

      const plan = await getPlan(subscription.planId);
      if (!plan) return notFound("Plan", subscription.planId);

      const now = new Date();
      const updated: Subscription = {
        ...subscription,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodStart: now.toISOString(),
        currentPeriodEnd: computePeriodEnd(now, plan.interval).toISOString(),
        updatedAt: nowIso(),
      };

      return success(await store.subscriptions.save(updated));
    },

    async handleExpiration(subscriptionId) {
      const subscription = await getSubscription(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      const updated: Subscription = {
        ...subscription,
        status: SubscriptionStatus.EXPIRED,
        updatedAt: nowIso(),
      };

      return success(await store.subscriptions.save(updated));
    },
  };
}
