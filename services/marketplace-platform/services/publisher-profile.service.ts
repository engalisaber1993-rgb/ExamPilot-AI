/**
 * Enterprise Marketplace Platform — publisher profile service.
 */

import type { IPublisherProfileService, IMarketplaceStore } from "@/types/marketplace-platform";

import { createPublisherProfile } from "../factory/marketplace.factory";
import { notFound, nowIso, success } from "../utils/marketplace.utils";

export function createPublisherProfileService(
  store: IMarketplaceStore
): IPublisherProfileService {
  return {
    async create(input) {
      const profile = createPublisherProfile(input);
      return success(await store.publishers.save(profile));
    },

    async update(id, patch) {
      const existing = await store.publishers.findById(id);
      if (!existing) return notFound("PublisherProfile", id);
      return success(await store.publishers.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },

    async getById(id) {
      const profile = await store.publishers.findById(id);
      if (!profile) return notFound("PublisherProfile", id);
      return success(profile);
    },

    async getByOrganizationId(orgId) {
      return success(await store.publishers.findByOrganizationId(orgId));
    },

    async list(query) {
      return success(await store.publishers.list(query));
    },
  };
}
