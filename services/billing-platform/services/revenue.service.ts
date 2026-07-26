/**
 * Enterprise Billing Platform — revenue analytics service.
 */

import type { IBillingStore, IRevenueEngine, IRevenueService } from "@/types/billing-platform";

import { success } from "../utils/billing.utils";

type RevenueServiceDeps = {
  store: IBillingStore;
  engine: IRevenueEngine;
};

export function createRevenueService(deps: RevenueServiceDeps): IRevenueService {
  const { store, engine } = deps;

  return {
    async getSnapshot(query) {
      const snapshot = await engine.computeSnapshot(store, query);
      return success(snapshot);
    },

    async calculateMrr() {
      const subscriptions = (await store.subscriptions.list({ pageSize: 10000 })).items;
      const plans = (await store.plans.list({ pageSize: 10000 })).items;
      const active = subscriptions.filter((s) => s.status === "active" || s.status === "trialing");
      return success(engine.computeMrr(active, plans));
    },

    async calculateArr() {
      const mrrResult = await this.calculateMrr();
      if (!mrrResult.success) return mrrResult;
      return success(engine.computeArr(mrrResult.data));
    },
  };
}
