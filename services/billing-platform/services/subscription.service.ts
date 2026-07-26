/**
 * Enterprise Billing Platform — subscription service.
 */

import type {
  IBillingStore,
  ISubscriptionEngine,
  ISubscriptionService,
  IPaymentAdapterRegistry,
} from "@/types/billing-platform";
import {
  BillingErrorCode,
  BillingEventType,
  SubscriptionStatus,
} from "@/types/billing-platform";

import { createSubscriptionForPlan } from "../factory/billing.factory";
import type { createBillingEventBus } from "../events/billing-event-bus";
import {
  createServiceError,
  failure,
  generateEventId,
  notFound,
  nowIso,
  success,
  validationFailed,
} from "../utils/billing.utils";

type SubscriptionServiceDeps = {
  store: IBillingStore;
  engine: ISubscriptionEngine;
  paymentRegistry?: IPaymentAdapterRegistry;
  eventBus?: ReturnType<typeof createBillingEventBus>;
};

export function createSubscriptionService(deps: SubscriptionServiceDeps): ISubscriptionService {
  const { store, engine, paymentRegistry, eventBus } = deps;

  return {
    async create(customerId, planId, options = {}) {
      const plan = await store.plans.findById(planId);
      if (!plan) return notFound("Plan", planId);

      const existing = await store.subscriptions.findByCustomerId(customerId);
      if (existing) return validationFailed("Customer already has an active subscription");

      let couponId: string | undefined;
      if (options.couponCode) {
        const coupon = await store.coupons.findByCode(options.couponCode);
        if (!coupon) return notFound("Coupon", options.couponCode);
        couponId = coupon.id;
      }

      const subscription = createSubscriptionForPlan(customerId, plan, {
        quantity: options.quantity,
        couponId,
        trialDays: plan.trialDays,
      });

      const adapter = paymentRegistry?.getDefault();
      if (adapter && plan.price.amount > 0) {
        const providerResult = await adapter.createSubscription({
          customerId,
          planExternalId: plan.id,
          interval: plan.interval,
          quantity: options.quantity,
          trialDays: plan.trialDays,
        });
        if (providerResult.success) {
          subscription.providerRef = providerResult.data.providerRef;
        }
      }

      const saved = await store.subscriptions.save(subscription);

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.SUBSCRIPTION_CREATED,
        timestamp: nowIso(),
        customerId,
        subscriptionId: saved.id,
        planTier: plan.tier,
      });

      return success(saved);
    },

    async getById(subscriptionId) {
      const sub = await store.subscriptions.findById(subscriptionId);
      if (!sub) return notFound("Subscription", subscriptionId);
      return success(sub);
    },

    async getByCustomerId(customerId) {
      return success(await store.subscriptions.findByCustomerId(customerId));
    },

    async list(query) {
      return success(await store.subscriptions.list(query));
    },

    async upgrade(subscriptionId, newPlanId) {
      return engine.changePlan(subscriptionId, newPlanId, true);
    },

    async downgrade(subscriptionId, newPlanId) {
      return engine.changePlan(subscriptionId, newPlanId, false);
    },

    async pause(subscriptionId) {
      const sub = await store.subscriptions.findById(subscriptionId);
      if (!sub) return notFound("Subscription", subscriptionId);
      if (sub.status === SubscriptionStatus.PAUSED) {
        return failure(createServiceError(BillingErrorCode.SUBSCRIPTION_ALREADY_PAUSED, "Already paused"));
      }

      if (sub.providerRef) {
        const adapter = paymentRegistry?.get(sub.providerRef.provider);
        await adapter?.pauseSubscription(sub.providerRef.externalId);
      }

      const updated = await store.subscriptions.save({
        ...sub,
        status: SubscriptionStatus.PAUSED,
        pausedAt: nowIso(),
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.SUBSCRIPTION_PAUSED,
        timestamp: nowIso(),
        customerId: sub.customerId,
        subscriptionId,
      });

      return success(updated);
    },

    async resume(subscriptionId) {
      const sub = await store.subscriptions.findById(subscriptionId);
      if (!sub) return notFound("Subscription", subscriptionId);
      if (sub.status !== SubscriptionStatus.PAUSED) {
        return failure(createServiceError(BillingErrorCode.SUBSCRIPTION_NOT_PAUSED, "Subscription is not paused"));
      }

      if (sub.providerRef) {
        const adapter = paymentRegistry?.get(sub.providerRef.provider);
        await adapter?.resumeSubscription(sub.providerRef.externalId);
      }

      const updated = await store.subscriptions.save({
        ...sub,
        status: SubscriptionStatus.ACTIVE,
        resumedAt: nowIso(),
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.SUBSCRIPTION_RESUMED,
        timestamp: nowIso(),
        customerId: sub.customerId,
        subscriptionId,
      });

      return success(updated);
    },

    async cancel(subscriptionId, atPeriodEnd = true) {
      const sub = await store.subscriptions.findById(subscriptionId);
      if (!sub) return notFound("Subscription", subscriptionId);
      if (sub.status === SubscriptionStatus.CANCELED) {
        return failure(createServiceError(BillingErrorCode.SUBSCRIPTION_ALREADY_CANCELED, "Already canceled"));
      }

      if (sub.providerRef) {
        const adapter = paymentRegistry?.get(sub.providerRef.provider);
        await adapter?.cancelSubscription(sub.providerRef.externalId, atPeriodEnd);
      }

      const updated = await store.subscriptions.save({
        ...sub,
        status: atPeriodEnd ? sub.status : SubscriptionStatus.CANCELED,
        cancelAtPeriodEnd: atPeriodEnd,
        canceledAt: atPeriodEnd ? sub.canceledAt : nowIso(),
        autoRenew: false,
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.SUBSCRIPTION_CANCELED,
        timestamp: nowIso(),
        customerId: sub.customerId,
        subscriptionId,
      });

      return success(updated);
    },

    async renew(subscriptionId) {
      return engine.handleRenewal(subscriptionId);
    },
  };
}
