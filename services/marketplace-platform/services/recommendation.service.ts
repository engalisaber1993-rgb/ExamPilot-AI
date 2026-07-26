/**
 * Enterprise Marketplace Platform — recommendation service.
 */

import type {
  IMarketplaceStore,
  IRecommendationEngine,
  IRecommendationService,
} from "@/types/marketplace-platform";
import { CatalogSortMode, ProductStatus } from "@/types/marketplace-platform";

import { notFound, success } from "../utils/marketplace.utils";

type RecommendationServiceDeps = {
  store: IMarketplaceStore;
  recommendationEngine: IRecommendationEngine;
};

export function createRecommendationService(
  deps: RecommendationServiceDeps
): IRecommendationService {
  const { store, recommendationEngine } = deps;

  return {
    async getForUser(query) {
      const result = await store.products.list({
        status: ProductStatus.PUBLISHED,
        pageSize: query.pageSize ?? 100,
      });

      const candidates = recommendationEngine.scoreCandidates(result.items, query);
      return success(candidates.slice(0, query.pageSize ?? 20));
    },

    async getRelated(productId, limit = 10) {
      const product = await store.products.findById(productId);
      if (!product) return notFound("Product", productId);

      const result = await store.products.list({
        status: ProductStatus.PUBLISHED,
        pageSize: 200,
      });

      const candidates = result.items
        .filter((p) => p.id !== productId)
        .map((candidate) => ({
          productId: candidate.id,
          score: recommendationEngine.computeRelatedScore(product, candidate),
          reason: "Related learning content",
          sortMode: CatalogSortMode.RECOMMENDED,
        }))
        .filter((c) => c.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit);

      return success(candidates);
    },
  };
}
