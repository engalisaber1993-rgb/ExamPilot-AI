/**
 * Enterprise Marketplace Platform — creator dashboard service.
 */

import type {
  ICreatorDashboardService,
  ICreatorEngine,
  IMarketplaceStore,
  ISalesAnalyticsService,
} from "@/types/marketplace-platform";
import { ModerationStatus } from "@/types/marketplace-platform";

import { notFound, success, zeroMoney } from "../utils/marketplace.utils";

type CreatorDashboardServiceDeps = {
  store: IMarketplaceStore;
  creatorEngine: ICreatorEngine;
  salesAnalytics: ISalesAnalyticsService;
};

export function createCreatorDashboardService(
  deps: CreatorDashboardServiceDeps
): ICreatorDashboardService {
  const { store, creatorEngine, salesAnalytics } = deps;

  return {
    async getDashboard(sellerId) {
      const creator = await store.creators.findById(sellerId);
      const publisher = creator ? null : await store.publishers.findById(sellerId);

      if (!creator && !publisher) return notFound("Seller", sellerId);

      const profile = creator ?? publisher!;
      const productsResult = await store.products.list({ sellerId, pageSize: 1000 });
      const metrics = creatorEngine.computeDashboardMetrics(profile, productsResult.items);

      const moderation = await store.moderation.list({
        status: ModerationStatus.PENDING,
        pageSize: 1000,
      });

      const pendingModeration = moderation.items.filter((m) => {
        if (m.entityType !== "product") return false;
        const product = productsResult.items.find((p) => p.id === m.entityId);
        return product !== undefined;
      }).length;

      const analyticsResult = await salesAnalytics.getSnapshot({ sellerId });
      const analytics = analyticsResult.success
        ? analyticsResult.data
        : {
            sellerId,
            periodStart: new Date().toISOString(),
            periodEnd: new Date().toISOString(),
            totalRevenue: zeroMoney(),
            totalSales: 0,
            totalDownloads: 0,
            topProductIds: [],
            revenueByProduct: {},
            revenueByType: {},
          };

      const purchases = await store.purchases.list({ pageSize: 10 });

      return success({
        sellerId,
        sellerType: profile.sellerType,
        totalProducts: metrics.totalProducts ?? 0,
        publishedProducts: metrics.publishedProducts ?? 0,
        pendingModeration,
        totalRevenue: analytics.totalRevenue,
        totalSales: profile.totalSales,
        averageRating: profile.averageRating,
        totalReviews: profile.totalReviews,
        recentPurchases: purchases.items.slice(0, 5),
        topProducts: metrics.topProducts ?? [],
        analytics,
      });
    },
  };
}
