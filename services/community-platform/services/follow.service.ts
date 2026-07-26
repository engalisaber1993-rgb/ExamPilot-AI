/**
 * Enterprise Learning Community Platform — follow service.
 */

import type { ICommunityEventBus, ICommunityStore, IFollowService } from "@/types/community-platform";
import { CommunityErrorCode, CommunityEventType } from "@/types/community-platform";

import { createFollowRelation } from "../factory/community.factory";
import { failure, generateEventId, nowIso, success } from "../utils/community.utils";

type FollowServiceDeps = { store: ICommunityStore; eventBus?: ICommunityEventBus };

export function createFollowService(deps: FollowServiceDeps): IFollowService {
  const { store, eventBus } = deps;

  return {
    async follow(followerId, followingId) {
      if (followerId === followingId) {
        return failure({ code: CommunityErrorCode.VALIDATION_FAILED, message: "Cannot follow yourself" });
      }
      const existing = await store.follows.findByPair(followerId, followingId);
      if (existing) {
        return failure({ code: CommunityErrorCode.ALREADY_FOLLOWING, message: "Already following" });
      }
      const relation = await store.follows.save(createFollowRelation(followerId, followingId));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.FOLLOW_CREATED,
        timestamp: nowIso(),
        followerId,
        followingId,
      });
      return success(relation);
    },

    async unfollow(followerId, followingId) {
      const existing = await store.follows.findByPair(followerId, followingId);
      if (existing) await store.follows.delete(existing.id);
      return success(undefined as void);
    },

    async getFollowers(userId, query) {
      return success(await store.follows.list({ ...query, followingId: userId }));
    },

    async getFollowing(userId, query) {
      return success(await store.follows.list({ ...query, followerId: userId }));
    },

    async isFollowing(followerId, followingId) {
      const existing = await store.follows.findByPair(followerId, followingId);
      return success(!!existing);
    },
  };
}
