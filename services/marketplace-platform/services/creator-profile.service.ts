/**
 * Enterprise Marketplace Platform — creator profile service.
 */

import type { ICreatorEngine, ICreatorProfileService, IMarketplaceStore } from "@/types/marketplace-platform";

import { createCreatorProfile } from "../factory/marketplace.factory";
import { notFound, nowIso, success } from "../utils/marketplace.utils";

export function createCreatorProfileService(
  store: IMarketplaceStore,
  creatorEngine: ICreatorEngine
): ICreatorProfileService {
  return {
    async create(input) {
      const typeCheck = creatorEngine.validateSellerType(input.sellerType);
      if (!typeCheck.success) return typeCheck;

      const profile = createCreatorProfile({
        userId: input.userId,
        sellerType: input.sellerType,
        displayName: input.displayName,
        slug: input.slug,
        revenueSharePercentage:
          input.revenueSharePercentage ?? creatorEngine.defaultRevenueShare(input.sellerType),
        expertiseTags: input.expertiseTags,
        certificationIds: input.certificationIds,
        bio: input.bio,
        avatarUrl: input.avatarUrl,
        bannerUrl: input.bannerUrl,
        socialLinks: input.socialLinks,
        metadata: input.metadata,
      });

      return success(await store.creators.save(profile));
    },

    async update(id, patch) {
      const existing = await store.creators.findById(id);
      if (!existing) return notFound("CreatorProfile", id);
      return success(await store.creators.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },

    async getById(id) {
      const profile = await store.creators.findById(id);
      if (!profile) return notFound("CreatorProfile", id);
      return success(profile);
    },

    async getByUserId(userId) {
      return success(await store.creators.findByUserId(userId));
    },

    async getBySlug(slug) {
      const profile = await store.creators.findBySlug(slug);
      if (!profile) return notFound("CreatorProfile", slug);
      return success(profile);
    },

    async list(query) {
      return success(await store.creators.list(query));
    },
  };
}
