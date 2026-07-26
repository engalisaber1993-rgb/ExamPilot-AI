/**
 * Enterprise Marketplace Platform — sales analytics service.
 */

import type { ISalesAnalyticsService, IMarketplaceStore } from "@/types/marketplace-platform";

import { nowIso, success, zeroMoney } from "../utils/marketplace.utils";

export function createSalesAnalyticsService(store: IMarketplaceStore): ISalesAnalyticsService {
  return {
    async getSnapshot(query) {
      const purchases = await store.purchases.list({
        pageSize: 10000,
      });

      const sellerPurchases = purchases.items.filter((p) => {
        if (query.periodStart && p.purchasedAt < query.periodStart) return false;
        if (query.periodEnd && p.purchasedAt > query.periodEnd) return false;
        return true;
      });

      const productIds = new Set<string>();
      const revenueByProduct: Record<string, typeof sellerPurchases[0]["amount"]> = {};
      let totalRevenue = zeroMoney();

      for (const purchase of sellerPurchases) {
        const product = await store.products.findById(purchase.productId);
        if (!product || product.sellerId !== query.sellerId) continue;

        productIds.add(product.id);
        revenueByProduct[product.id] = revenueByProduct[product.id] ?? zeroMoney();
        revenueByProduct[product.id] = {
          amount: revenueByProduct[product.id].amount + purchase.amount.amount,
          currency: purchase.amount.currency,
        };
        totalRevenue = {
          amount: totalRevenue.amount + purchase.amount.amount,
          currency: purchase.amount.currency,
        };
      }

      const downloads = await store.downloads.list({ pageSize: 10000 });
      const sellerDownloads = downloads.items.filter((d) => productIds.has(d.productId));

      const topProductIds = Object.entries(revenueByProduct)
        .sort(([, a], [, b]) => b.amount - a.amount)
        .slice(0, 5)
        .map(([id]) => id);

      return success({
        sellerId: query.sellerId,
        periodStart: query.periodStart ?? nowIso(),
        periodEnd: query.periodEnd ?? nowIso(),
        totalRevenue,
        totalSales: sellerPurchases.length,
        totalDownloads: sellerDownloads.length,
        topProductIds,
        revenueByProduct,
        revenueByType: {},
      });
    },
  };
}
