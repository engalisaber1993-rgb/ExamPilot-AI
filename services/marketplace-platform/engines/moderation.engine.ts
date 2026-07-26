/**
 * Enterprise Marketplace Platform — moderation engine.
 */

import type {
  IModerationEngine,
  MarketplaceProduct,
  ModerationQueueItem,
  ProductReview,
} from "@/types/marketplace-platform";
import { ProductStatus, ProductVisibility, ReviewStatus } from "@/types/marketplace-platform";

const PRIORITY_BY_ENTITY: Record<ModerationQueueItem["entityType"], number> = {
  product: 5,
  review: 3,
  creator: 4,
  publisher: 4,
  store: 4,
};

export function createModerationEngine(): IModerationEngine {
  return {
    computePriority(entityType, reason) {
      let priority = PRIORITY_BY_ENTITY[entityType] ?? 1;
      if (reason?.toLowerCase().includes("urgent")) priority += 5;
      if (reason?.toLowerCase().includes("reported")) priority += 3;
      return priority;
    },

    requiresModeration(product) {
      if (product.visibility === ProductVisibility.OFFICIAL) return true;
      if (product.visibility === ProductVisibility.VERIFIED) return true;
      if (product.isOfficial) return true;
      if (product.status === ProductStatus.PENDING_REVIEW) return true;
      return false;
    },

    canAutoApprove(review) {
      if (review.reportedCount > 0) return false;
      if (review.rating <= 2 && review.body && review.body.length > 200) return false;
      return review.status === ReviewStatus.PENDING;
    },
  };
}
