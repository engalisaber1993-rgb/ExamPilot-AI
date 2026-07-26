/**
 * Enterprise Learning Community Platform — discussion, comment, reply services.
 */

import type {
  ICommentService,
  ICommunityEventBus,
  ICommunityStore,
  IDiscussionService,
  IReplyService,
} from "@/types/community-platform";
import { CommunityEventType, ContentStatus } from "@/types/community-platform";

import { createComment, createDiscussion, createReply } from "../factory/community.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/community.utils";

type ContentServiceDeps = { store: ICommunityStore; eventBus?: ICommunityEventBus };

export function createDiscussionService(deps: ContentServiceDeps): IDiscussionService {
  const { store, eventBus } = deps;

  return {
    async create(input) {
      const discussion = createDiscussion({ ...input, status: input.status ?? ContentStatus.PUBLISHED });
      const saved = await store.discussions.save(discussion);
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.CONTENT_PUBLISHED,
        timestamp: nowIso(),
        contentId: saved.id,
        contentType: saved.contentType,
        authorId: saved.authorId,
        communityId: saved.communityId,
      });
      return success(saved);
    },
    async getById(id) {
      const item = await store.discussions.findById(id);
      return item ? success(item) : notFound("Discussion", id);
    },
    async list(query) {
      return success(await store.discussions.list(query));
    },
  };
}

export function createCommentService(deps: ContentServiceDeps): ICommentService {
  const { store } = deps;

  return {
    async create(input) {
      return success(await store.comments.save(createComment({ ...input, status: input.status ?? ContentStatus.PUBLISHED })));
    },
    async getById(id) {
      const item = await store.comments.findById(id);
      return item ? success(item) : notFound("Comment", id);
    },
    async list(query) {
      return success(await store.comments.list(query));
    },
  };
}

export function createReplyService(deps: ContentServiceDeps): IReplyService {
  const { store } = deps;

  return {
    async create(input) {
      return success(await store.replies.save(createReply({ ...input, status: input.status ?? ContentStatus.PUBLISHED })));
    },
    async list(query) {
      return success(await store.replies.list(query));
    },
  };
}
