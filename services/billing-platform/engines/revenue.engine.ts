/**
 * Enterprise Billing Platform — revenue analytics engine.
 */

import type {
  IBillingStore,
  IRevenueEngine,
  Plan,
  RevenueQuery,
  RevenueSnapshot,
  Subscription,
} from "@/types/billing-platform";
import { BillingInterval, CurrencyCode, SubscriptionStatus } from "@/types/billing-platform";

export function createRevenueEngine(): IRevenueEngine {
  return {
    async computeSnapshot(store, query): Promise<RevenueSnapshot> {
      const payments = (await store.payments.list({ pageSize: 10000 })).items;
      const refunds = (await store.refunds.list({ pageSize: 10000 })).items;
      const subscriptions = (await store.subscriptions.list({ pageSize: 10000 })).items;
      const plans = (await store.plans.list({ pageSize: 10000 })).items;

      const from = new Date(query.fromDate);
      const to = new Date(query.toDate);

      const periodPayments = payments.filter((p) => {
        const d = new Date(p.createdAt);
        return d >= from && d <= to && p.status === "succeeded";
      });

      const periodRefunds = refunds.filter((r) => {
        const d = new Date(r.createdAt);
        return d >= from && d <= to && r.status === "succeeded";
      });

      const grossRevenue = periodPayments.reduce((s, p) => s + p.amount.amount, 0);
      const refundTotal = periodRefunds.reduce((s, r) => s + r.amount.amount, 0);

      const activeSubscriptions = subscriptions.filter(
        (s) => s.status === SubscriptionStatus.ACTIVE || s.status === SubscriptionStatus.TRIALING
      );

      const mrr = this.computeMrr(activeSubscriptions, plans);
      const canceledInPeriod = subscriptions.filter((s) => {
        if (!s.canceledAt) return false;
        const d = new Date(s.canceledAt);
        return d >= from && d <= to;
      }).length;

      const newInPeriod = subscriptions.filter((s) => {
        const d = new Date(s.createdAt);
        return d >= from && d <= to;
      }).length;

      const byPlanTier: RevenueSnapshot["byPlanTier"] = {};
      for (const sub of activeSubscriptions) {
        byPlanTier[sub.planTier] = (byPlanTier[sub.planTier] ?? 0) + 1;
      }

      const byProvider: RevenueSnapshot["byProvider"] = {};
      for (const payment of periodPayments) {
        byProvider[payment.provider] = (byProvider[payment.provider] ?? 0) + payment.amount.amount;
      }

      return {
        periodStart: query.fromDate,
        periodEnd: query.toDate,
        currency: query.currency as RevenueSnapshot["currency"] ?? CurrencyCode.USD,
        grossRevenue,
        netRevenue: grossRevenue - refundTotal,
        refunds: refundTotal,
        discounts: 0,
        taxes: 0,
        mrr,
        arr: this.computeArr(mrr),
        activeSubscriptions: activeSubscriptions.length,
        churnRate: activeSubscriptions.length > 0 ? canceledInPeriod / activeSubscriptions.length : 0,
        newSubscriptions: newInPeriod,
        canceledSubscriptions: canceledInPeriod,
        byPlanTier,
        byProvider,
      };
    },

    computeMrr(subscriptions, plans) {
      let mrr = 0;
      const planMap = new Map(plans.map((p) => [p.id, p]));

      for (const sub of subscriptions) {
        const plan = planMap.get(sub.planId);
        if (!plan) continue;

        const amount = plan.price.amount * sub.quantity;
        switch (plan.interval) {
          case BillingInterval.MONTHLY:
            mrr += amount;
            break;
          case BillingInterval.YEARLY:
            mrr += amount / 12;
            break;
          case BillingInterval.LIFETIME:
            break;
        }
      }

      return Math.round(mrr * 100) / 100;
    },

    computeArr(mrr) {
      return Math.round(mrr * 12 * 100) / 100;
    },
  };
}
