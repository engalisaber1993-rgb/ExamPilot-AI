/**
 * Enterprise Learning Community Platform — profile service.
 */

import type { ICommunityEventBus, ICommunityStore, IProfileService } from "@/types/community-platform";
import { CommunityErrorCode, CommunityEventType } from "@/types/community-platform";

import { createCommunityProfile } from "../factory/community.factory";
import { failure, generateEventId, notFound, nowIso, success } from "../utils/community.utils";

type ProfileServiceDeps = {
  store: ICommunityStore;
  eventBus?: ICommunityEventBus;
};

export function createProfileService(deps: ProfileServiceDeps): IProfileService {
  const { store, eventBus } = deps;

  return {
    async create(input) {
      const existing = await store.profiles.findByUserId(input.userId);
      if (existing) {
        return failure({ code: CommunityErrorCode.DUPLICATE, message: "Profile already exists for user" });
      }
      const profile = createCommunityProfile(input);
      const saved = await store.profiles.save(profile);
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.PROFILE_CREATED,
        timestamp: nowIso(),
        profileId: saved.id,
        userId: saved.userId,
      });
      return success(saved);
    },

    async update(id, patch) {
      const existing = await store.profiles.findById(id);
      if (!existing) return notFound("Profile", id);
      const updated = await store.profiles.save({ ...existing, ...patch, updatedAt: nowIso() });
      await eventBus?.publish({
        eventId: generateEventId(),
        type: CommunityEventType.PROFILE_UPDATED,
        timestamp: nowIso(),
        profileId: updated.id,
        userId: updated.userId,
      });
      return success(updated);
    },

    async getById(id) {
      const profile = await store.profiles.findById(id);
      return profile ? success(profile) : notFound("Profile", id);
    },

    async getByUserId(userId) {
      return success(await store.profiles.findByUserId(userId));
    },

    async getBySlug(slug) {
      const profile = await store.profiles.findBySlug(slug);
      return profile ? success(profile) : notFound("Profile", slug);
    },

    async list(query) {
      return success(await store.profiles.list(query));
    },
  };
}
