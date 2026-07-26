/**
 * Enterprise Learning Community Platform — organization profile service.
 */

import type { ICommunityStore, IOrganizationProfileService } from "@/types/community-platform";

import { createOrganizationProfile } from "../factory/community.factory";
import { notFound, nowIso, success } from "../utils/community.utils";

export function createOrganizationProfileService(store: ICommunityStore): IOrganizationProfileService {
  return {
    async create(input) {
      return success(await store.organizationProfiles.save(createOrganizationProfile(input)));
    },
    async update(id, patch) {
      const existing = await store.organizationProfiles.findById(id);
      if (!existing) return notFound("OrganizationProfile", id);
      return success(await store.organizationProfiles.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },
    async getById(id) {
      const profile = await store.organizationProfiles.findById(id);
      return profile ? success(profile) : notFound("OrganizationProfile", id);
    },
    async getBySlug(slug) {
      const profile = await store.organizationProfiles.findBySlug(slug);
      return profile ? success(profile) : notFound("OrganizationProfile", slug);
    },
    async list(query) {
      return success(await store.organizationProfiles.list(query));
    },
  };
}
