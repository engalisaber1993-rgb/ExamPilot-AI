/**
 * Enterprise Marketplace Platform — creator engine.
 */

import type {
  CreatorDashboard,
  CreatorProfile,
  ICreatorEngine,
  MarketplaceProduct,
  PublisherProfile,
} from "@/types/marketplace-platform";
import { SellerType } from "@/types/marketplace-platform";

import { success, validationFailed, zeroMoney } from "../utils/marketplace.utils";

const REVENUE_SHARE_BY_SELLER: Record<SellerType, number> = {
  [SellerType.INDIVIDUAL_CREATOR]: 70,
  [SellerType.INSTRUCTOR]: 75,
  [SellerType.ORGANIZATION]: 65,
  [SellerType.UNIVERSITY]: 60,
  [SellerType.TRAINING_CENTER]: 65,
  [SellerType.OFFICIAL_PROVIDER]: 80,
  [SellerType.ENTERPRISE]: 55,
};

export function createCreatorEngine(): ICreatorEngine {
  return {
    validateSellerType(sellerType) {
      if (!Object.values(SellerType).includes(sellerType)) {
        return validationFailed(`Invalid seller type: ${sellerType}`);
      }
      return success(undefined as void);
    },

    computeDashboardMetrics(profile, products) {
      const sellerProducts = products.filter((p) => p.sellerId === profile.id);
      const published = sellerProducts.filter((p) => p.status === "published");

      return {
        sellerId: profile.id,
        sellerType: profile.sellerType,
        totalProducts: sellerProducts.length,
        publishedProducts: published.length,
        totalRevenue: zeroMoney(),
        totalSales: profile.totalSales,
        averageRating: profile.averageRating,
        totalReviews: profile.totalReviews,
        recentPurchases: [],
        topProducts: [...sellerProducts]
          .sort((a, b) => b.purchaseCount - a.purchaseCount)
          .slice(0, 5),
      } satisfies Partial<CreatorDashboard>;
    },

    defaultRevenueShare(sellerType) {
      return REVENUE_SHARE_BY_SELLER[sellerType] ?? 70;
    },
  };
}
