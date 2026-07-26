/**
 * Enterprise Marketplace Platform — review engine.
 */

import type {
  IReviewEngine,
  ProductRatingSummary,
  ProductReview,
} from "@/types/marketplace-platform";
import { ReviewStatus } from "@/types/marketplace-platform";

import { clampRating, computeAverageRating, nowIso, success, validationFailed } from "../utils/marketplace.utils";

export function createReviewEngine(): IReviewEngine {
  return {
    computeRatingSummary(reviews) {
      const approved = reviews.filter((r) => r.status === ReviewStatus.APPROVED);
      const ratings = approved.map((r) => r.rating);
      const distribution: ProductRatingSummary["distribution"] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };

      for (const rating of ratings) {
        const key = clampRating(rating) as 1 | 2 | 3 | 4 | 5;
        distribution[key] += 1;
      }

      const productId = reviews[0]?.productId ?? "";
      return {
        productId,
        averageRating: computeAverageRating(ratings),
        totalReviews: approved.length,
        distribution,
        lastUpdatedAt: nowIso(),
      };
    },

    validateReview(review) {
      if (review.rating < 1 || review.rating > 5) {
        return validationFailed("Rating must be between 1 and 5");
      }
      if (!review.productId) {
        return validationFailed("Product ID is required");
      }
      if (!review.userId) {
        return validationFailed("User ID is required");
      }
      return success(undefined as void);
    },

    canUserReview(userId, productId, existing) {
      if (!userId || !productId) {
        return validationFailed("User and product are required");
      }
      if (existing) {
        return validationFailed("User has already reviewed this product");
      }
      return success(undefined as void);
    },
  };
}
