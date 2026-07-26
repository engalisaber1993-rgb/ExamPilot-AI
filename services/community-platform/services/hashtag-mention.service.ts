/**
 * Enterprise Learning Community Platform — hashtag & mention services.
 */

import type { ICommunityStore, IHashtagService, IMentionService } from "@/types/community-platform";

import { createHashtag, createMention } from "../factory/community.factory";
import { extractHashtags, extractMentionUserIds, slugify, success } from "../utils/community.utils";

export function createHashtagService(store: ICommunityStore): IHashtagService {
  return {
    async getOrCreate(tag) {
      const normalized = tag.toLowerCase();
      const existing = await store.hashtags.findByTag(normalized);
      if (existing) return success(existing);
      return success(await store.hashtags.save(createHashtag(normalized, slugify(normalized))));
    },
    async list(query) {
      return success(await store.hashtags.list(query));
    },
    extractFromContent(body) {
      return extractHashtags(body).map((tag) => ({ tag, slug: slugify(tag) }));
    },
  };
}

export function createMentionService(store: ICommunityStore): IMentionService {
  return {
    async create(input) {
      return success(await store.mentions.save(createMention(input)));
    },
    async list(query) {
      return success(await store.mentions.list(query));
    },
    async markRead(id) {
      const existing = await store.mentions.findById(id);
      if (!existing) return success(existing!);
      return success(await store.mentions.save({ ...existing, isRead: true }));
    },
    parseMentions(body) {
      return extractMentionUserIds(body).map((userId) => ({ userId }));
    },
  };
}
