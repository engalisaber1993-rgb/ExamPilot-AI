/**
 * Enterprise Marketplace Platform — recommendation engine.
 */

import type {
  IRecommendationEngine,
  MarketplaceProduct,
  RecommendationCandidate,
  RecommendationQuery,
} from "@/types/marketplace-platform";
import { CatalogSortMode } from "@/types/marketplace-platform";

export function createRecommendationEngine(): IRecommendationEngine {
  return {
    scoreCandidates(products, context) {
      const exclude = new Set(context.excludeProductIds ?? []);
      return products
        .filter((p) => !exclude.has(p.id))
        .map((product) => ({
          productId: product.id,
          score: product.trendingScore + product.averageRating * 10,
          reason: "Based on trending and rating signals",
          sortMode: CatalogSortMode.RECOMMENDED,
        }))
        .sort((a, b) => b.score - a.score);
    },

    rankByMode(products, sortMode) {
      const sorted = [...products];

      switch (sortMode) {
        case CatalogSortMode.TOP_RATED:
          return sorted.sort((a, b) => b.averageRating - a.averageRating);
        case CatalogSortMode.TRENDING:
          return sorted.sort((a, b) => b.trendingScore - a.trendingScore);
        case CatalogSortMode.RECENTLY_PUBLISHED:
          return sorted.sort((a, b) => {
            const aTime = a.publishedAt ? new Date(a.publishedAt).getTime() : 0;
            const bTime = b.publishedAt ? new Date(b.publishedAt).getTime() : 0;
            return bTime - aTime;
          });
        case CatalogSortMode.BEST_SELLING:
          return sorted.sort((a, b) => b.purchaseCount - a.purchaseCount);
        case CatalogSortMode.FEATURED:
          return sorted.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
        default:
          return sorted.sort((a, b) => b.trendingScore - a.trendingScore);
      }
    },

    computeRelatedScore(source, candidate) {
      if (source.id === candidate.id) return 0;

      let score = 0;
      if (source.productType === candidate.productType) score += 20;
      if (source.sellerId === candidate.sellerId) score += 15;

      const sharedCategories = source.categoryIds.filter((id) =>
        candidate.categoryIds.includes(id)
      );
      score += sharedCategories.length * 10;

      const sharedTags = source.tagIds.filter((id) => candidate.tagIds.includes(id));
      score += sharedTags.length * 5;

      score += candidate.averageRating * 2;
      return score;
    },
  };
}
