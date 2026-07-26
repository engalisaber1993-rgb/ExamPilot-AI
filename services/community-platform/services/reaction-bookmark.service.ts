/**
 * Enterprise Learning Community Platform — reaction & bookmark services.
 */

import type {
  IBookmarkService,
  ICommunityEventBus,
  ICommunityStore,
  IReactionService,
} from "@/types/community-platform";
import { CommunityEventType } from "@/types/community-platform";

import { createCommunityBookmark, createReaction } from "../factory/community.factory";
import { generateEventId, nowIso, success } from "../utils/community.utils";

type EngagementServiceDeps = { store: ICommunityStore; eventBus?: ICommunityEventBus };

export function createReactionService(deps: EngagementServiceDeps): IReactionService {
  const { store, eventBus } = deps;

  return {
    async add(userId, targetType, targetId, reactionType) {
      const existing = await store.reactions.findByUserAndTarget(userId, targetType, targetId);
      if (existing) return success(existing);
      const reaction = await store.reactions.save(createReaction(userId, targetType, targetId, reactionType));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.CONTENT_REACTED,
        timestamp: nowIso(),
        contentId: targetId,
        userId,
        reactionType,
      });
      return success(reaction);
    },
    async remove(userId, targetType, targetId) {
      const existing = await store.reactions.findByUserAndTarget(userId, targetType, targetId);
      if (existing) await store.reactions.delete(existing.id);
      return success(undefined as void);
    },
    async list(query) {
      return success(await store.reactions.list(query));
    },
  };
}

export function createBookmarkService(store: ICommunityStore): IBookmarkService {
  return {
    async add(userId, targetType, targetId, notes) {
      const existing = await store.bookmarks.findByUserAndTarget(userId, targetType, targetId);
      if (existing) return success(existing);
      return success(await store.bookmarks.save(createCommunityBookmark(userId, targetType, targetId, notes)));
    },
    async remove(userId, targetType, targetId) {
      const existing = await store.bookmarks.findByUserAndTarget(userId, targetType, targetId);
      if (existing) await store.bookmarks.delete(existing.id);
      return success(undefined as void);
    },
    async list(query) {
      return success(await store.bookmarks.list(query));
    },
  };
}
