/**
 * Enterprise Marketplace Platform — review service.
 */

import type {
  IMarketplaceEventBus,
  IMarketplaceStore,
  IModerationEngine,
  IReviewEngine,
  IReviewService,
} from "@/types/marketplace-platform";
import {
  MarketplaceEventType,
  ModerationStatus,
  ReviewStatus,
} from "@/types/marketplace-platform";

import { createModerationItem, createProductReview } from "../factory/marketplace.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/marketplace.utils";

type ReviewServiceDeps = {
  store: IMarketplaceStore;
  reviewEngine: IReviewEngine;
  moderationEngine: IModerationEngine;
  eventBus?: IMarketplaceEventBus;
};

export function createReviewService(deps: ReviewServiceDeps): IReviewService {
  const { store, reviewEngine, moderationEngine, eventBus } = deps;

  return {
    async submit(input) {
      const existing = await store.reviews.findByProductAndUser(input.productId, input.userId);
      const canReview = reviewEngine.canUserReview(input.userId, input.productId, existing);
      if (!canReview.success) return canReview;

      const validation = reviewEngine.validateReview({
        ...input,
        status: ReviewStatus.PENDING,
        helpfulCount: 0,
        reportedCount: 0,
      });
      if (!validation.success) return validation;

      let review = createProductReview(input);

      if (moderationEngine.canAutoApprove(review)) {
        review = { ...review, status: ReviewStatus.APPROVED };
      }

      const saved = await store.reviews.save(review);

      if (saved.status === ReviewStatus.PENDING) {
        await store.moderation.save(
          createModerationItem({
            entityType: "review",
            entityId: saved.id,
            priority: moderationEngine.computePriority("review"),
            submittedBy: input.userId,
          })
        );
      }

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.REVIEW_SUBMITTED,
        timestamp: nowIso(),
        reviewId: saved.id,
        productId: saved.productId,
        userId: saved.userId,
      });

      return success(saved);
    },

    async approve(reviewId, moderatorId) {
      const review = await store.reviews.findById(reviewId);
      if (!review) return notFound("Review", reviewId);

      const updated = await store.reviews.save({
        ...review,
        status: ReviewStatus.APPROVED,
        moderatedBy: moderatorId,
        moderatedAt: nowIso(),
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.REVIEW_APPROVED,
        timestamp: nowIso(),
        reviewId,
        productId: updated.productId,
      });

      return success(updated);
    },

    async reject(reviewId, moderatorId) {
      const review = await store.reviews.findById(reviewId);
      if (!review) return notFound("Review", reviewId);

      return success(
        await store.reviews.save({
          ...review,
          status: ReviewStatus.REJECTED,
          moderatedBy: moderatorId,
          moderatedAt: nowIso(),
          updatedAt: nowIso(),
        })
      );
    },

    async getById(id) {
      const review = await store.reviews.findById(id);
      if (!review) return notFound("Review", id);
      return success(review);
    },

    async list(query) {
      return success(await store.reviews.list(query));
    },
  };
}
