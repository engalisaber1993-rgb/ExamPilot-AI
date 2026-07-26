/**
 * Enterprise Learning Community Platform — community service.
 */

import type { ICommunityEventBus, ICommunityService, ICommunityStore } from "@/types/community-platform";
import { CommunityErrorCode, CommunityEventType, CommunityMemberRole } from "@/types/community-platform";

import { createCommunityEntity, createCommunityMember } from "../factory/community.factory";
import { failure, generateEventId, notFound, nowIso, success } from "../utils/community.utils";

type CommunityServiceDeps = { store: ICommunityStore; eventBus?: ICommunityEventBus };

export function createCommunityService(deps: CommunityServiceDeps): ICommunityService {
  const { store, eventBus } = deps;

  return {
    async create(input) {
      const community = createCommunityEntity(input);
      const saved = await store.communities.save(community);
      await store.members.save(createCommunityMember(saved.id, saved.ownerId, CommunityMemberRole.OWNER));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.COMMUNITY_CREATED,
        timestamp: nowIso(),
        communityId: saved.id,
        ownerId: saved.ownerId,
      });
      return success(saved);
    },

    async update(id, patch) {
      const existing = await store.communities.findById(id);
      if (!existing) return notFound("Community", id);
      return success(await store.communities.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },

    async getById(id) {
      const community = await store.communities.findById(id);
      return community ? success(community) : notFound("Community", id);
    },

    async getBySlug(slug) {
      const community = await store.communities.findBySlug(slug);
      return community ? success(community) : notFound("Community", slug);
    },

    async list(query) {
      return success(await store.communities.list(query));
    },

    async join(communityId, userId, role = CommunityMemberRole.MEMBER) {
      const existing = await store.members.findByPair(communityId, userId);
      if (existing) {
        return failure({ code: CommunityErrorCode.ALREADY_MEMBER, message: "Already a member" });
      }
      const member = await store.members.save(createCommunityMember(communityId, userId, role));
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.MEMBER_JOINED,
        timestamp: nowIso(),
        communityId,
        userId,
      });
      return success(member);
    },

    async leave(communityId, userId) {
      const existing = await store.members.findByPair(communityId, userId);
      if (existing) await store.members.delete(existing.id);
      return success(undefined as void);
    },

    async listMembers(query) {
      return success(await store.members.list(query));
    },
  };
}
