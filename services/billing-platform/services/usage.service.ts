/**
 * Enterprise Billing Platform — usage metering service.
 */

import type {
  IBillingStore,
  IUsageMeteringEngine,
  IUsageService,
  UsageSummary,
} from "@/types/billing-platform";
import { BillingEventType } from "@/types/billing-platform";

import type { createBillingEventBus } from "../events/billing-event-bus";
import {
  generateEntityId,
  generateEventId,
  notFound,
  nowIso,
  success,
} from "../utils/billing.utils";

type UsageServiceDeps = {
  store: IBillingStore;
  engine: IUsageMeteringEngine;
  eventBus?: ReturnType<typeof createBillingEventBus>;
};

export function createUsageService(deps: UsageServiceDeps): IUsageService {
  const { store, engine, eventBus } = deps;

  return {
    async record(customerId, subscriptionId, unit, quantity, idempotencyKey) {
      const subscription = await store.subscriptions.findById(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      const summaryResult = await this.getSummary(customerId, subscriptionId);
      if (!summaryResult.success) return summaryResult as never;

      const limitCheck = engine.checkLimit(summaryResult.data, unit, quantity);
      if (!limitCheck.success) return limitCheck as never;

      const record = await store.usage.save({
        id: generateEntityId(),
        customerId,
        subscriptionId,
        unit,
        quantity,
        timestamp: nowIso(),
        idempotencyKey,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: BillingEventType.USAGE_RECORDED,
        timestamp: nowIso(),
        customerId,
        usageRecordId: record.id,
        unit,
        quantity,
      });

      return success(record);
    },

    async getSummary(customerId, subscriptionId): Promise<import("@/types/billing-platform").BillingServiceResult<UsageSummary>> {
      const subscription = await store.subscriptions.findById(subscriptionId);
      if (!subscription) return notFound("Subscription", subscriptionId);

      const plan = await store.plans.findById(subscription.planId);
      const records = (await store.usage.list({ customerId, subscriptionId, pageSize: 10000 })).items;
      const usage = engine.aggregateUsage(records);

      return success({
        customerId,
        subscriptionId,
        periodStart: subscription.currentPeriodStart,
        periodEnd: subscription.currentPeriodEnd,
        usage,
        limits: plan?.usageLimits ?? {},
        overages: {},
      });
    },

    async list(query) {
      return success(await store.usage.list(query));
    },
  };
}
