/**
 * Enterprise Learning Community Platform — peer review, voting, verified contributor services.
 */

import type {
  ICommunityEventBus,
  ICommunityStore,
  IPeerReviewService,
  IVerifiedContributorService,
  IVotingService,
} from "@/types/community-platform";
import { CommunityErrorCode, CommunityEventType, PeerReviewStatus } from "@/types/community-platform";

import { createContentVote, createPeerReview, createVerifiedContributor } from "../factory/community.factory";
import { computeVoteTally, failure, generateEventId, notFound, nowIso, success } from "../utils/community.utils";

export function createPeerReviewService(deps: {
  store: ICommunityStore;
  eventBus?: ICommunityEventBus;
}): IPeerReviewService {
  const { store, eventBus } = deps;

  return {
    async request(input) {
      return success(await store.peerReviews.save(createPeerReview(input)));
    },
    async submit(reviewId, feedback, rating) {
      const review = await store.peerReviews.findById(reviewId);
      if (!review) return notFound("PeerReview", reviewId);
      const completed = await store.peerReviews.save({
        ...review,
        status: PeerReviewStatus.COMPLETED,
        feedback,
        rating,
        completedAt: nowIso(),
        updatedAt: nowIso(),
      });
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.PEER_REVIEW_COMPLETED,
        timestamp: nowIso(),
        reviewId,
        reviewerId: completed.reviewerId,
      });
      return success(completed);
    },
    async list(query) {
      return success(await store.peerReviews.list(query));
    },
  };
}

export function createVotingService(deps: {
  store: ICommunityStore;
  eventBus?: ICommunityEventBus;
}): IVotingService {
  const { store, eventBus } = deps;

  return {
    async vote(userId, targetType, targetId, direction) {
      const existing = await store.votes.findByUserAndTarget(userId, targetId);
      if (existing) {
        return failure({ code: CommunityErrorCode.ALREADY_VOTED, message: "Already voted" });
      }
      const vote = await store.votes.save(createContentVote(userId, targetType, targetId, direction));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.VOTE_CAST,
        timestamp: nowIso(),
        targetId,
        userId,
        direction,
      });
      return success(vote);
    },
    async removeVote(userId, targetId) {
      const existing = await store.votes.findByUserAndTarget(userId, targetId);
      if (existing) await store.votes.delete(existing.id);
      return success(undefined as void);
    },
    async getTally(targetId) {
      const result = await store.votes.list({ targetId, pageSize: 10000 });
      return success(computeVoteTally(result.items));
    },
  };
}

export function createVerifiedContributorService(store: ICommunityStore): IVerifiedContributorService {
  return {
    async apply(input) {
      const existing = await store.verifiedContributors.findByUserId(input.userId);
      if (existing) return success(existing);
      return success(await store.verifiedContributors.save(createVerifiedContributor(input)));
    },
    async getByUserId(userId) {
      return success(await store.verifiedContributors.findByUserId(userId));
    },
    async list(query) {
      return success(await store.verifiedContributors.list(query));
    },
  };
}
