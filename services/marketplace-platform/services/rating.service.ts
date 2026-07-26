/**
 * Enterprise Marketplace Platform — rating service.
 */

import type {
  IMarketplaceStore,
  IProductService,
  IRatingService,
  IReviewEngine,
} from "@/types/marketplace-platform";
import { ReviewStatus } from "@/types/marketplace-platform";

import { notFound, nowIso, success } from "../utils/marketplace.utils";

type RatingServiceDeps = {
  store: IMarketplaceStore;
  reviewEngine: IReviewEngine;
  productService: IProductService;
};

export function createRatingService(deps: RatingServiceDeps): IRatingService {
  const { store, reviewEngine, productService } = deps;

  return {
    async getSummary(productId) {
      const reviews = await store.reviews.list({ productId, status: ReviewStatus.APPROVED, pageSize: 1000 });
      const summary = reviewEngine.computeRatingSummary(reviews.items);
      return success({ ...summary, productId });
    },

    async recalculate(productId) {
      const productResult = await productService.getById(productId);
      if (!productResult.success) return productResult;

      const reviews = await store.reviews.list({ productId, status: ReviewStatus.APPROVED, pageSize: 1000 });
      const summary = reviewEngine.computeRatingSummary(reviews.items);

      await productService.update(productId, {
        averageRating: summary.averageRating,
        reviewCount: summary.totalReviews,
        updatedAt: nowIso(),
      });

      return success({ ...summary, productId });
    },
  };
}

void notFound;
