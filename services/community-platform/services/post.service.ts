/**
 * Enterprise Learning Community Platform — post service.
 */

import type {
  ICommunityEventBus,
  ICommunityStore,
  IModerationEngine,
  IPostService,
} from "@/types/community-platform";
import { CommunityEventType, ContentStatus } from "@/types/community-platform";

import { createPost } from "../factory/community.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/community.utils";

type PostServiceDeps = {
  store: ICommunityStore;
  moderationEngine: IModerationEngine;
  eventBus?: ICommunityEventBus;
};

export function createPostService(deps: PostServiceDeps): IPostService {
  const { store, moderationEngine, eventBus } = deps;

  return {
    async create(input) {
      const post = createPost(input);
      if (moderationEngine.requiresModeration(post)) {
        post.status = ContentStatus.PENDING_REVIEW;
      }
      return success(await store.posts.save(post));
    },

    async update(id, patch) {
      const existing = await store.posts.findById(id);
      if (!existing) return notFound("Post", id);
      return success(await store.posts.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },

    async getById(id) {
      const post = await store.posts.findById(id);
      return post ? success(post) : notFound("Post", id);
    },

    async list(query) {
      return success(await store.posts.list(query));
    },

    async publish(id) {
      const existing = await store.posts.findById(id);
      if (!existing) return notFound("Post", id);
      const published = await store.posts.save({ ...existing, status: ContentStatus.PUBLISHED, updatedAt: nowIso() });
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.CONTENT_PUBLISHED,
        timestamp: nowIso(),
        contentId: published.id,
        contentType: published.contentType,
        authorId: published.authorId,
        communityId: published.communityId,
      });
      return success(published);
    },
  };
}
