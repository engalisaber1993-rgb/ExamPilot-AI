/**
 * Enterprise Marketplace Platform — tag service.
 */

import type { IMarketplaceStore, ITagService } from "@/types/marketplace-platform";

import { createTag } from "../factory/marketplace.factory";
import { generateEntityId, nowIso, slugify, success } from "../utils/marketplace.utils";

export function createTagService(store: IMarketplaceStore): ITagService {
  return {
    async create(input) {
      return success(await store.tags.save(createTag(input)));
    },

    async getOrCreate(name) {
      const slug = slugify(name);
      const existing = await store.tags.findBySlug(slug);
      if (existing) return success(existing);

      const now = nowIso();
      return success(
        await store.tags.save({
          id: generateEntityId(),
          slug,
          name,
          usageCount: 0,
          createdAt: now,
          updatedAt: now,
        })
      );
    },

    async list(query) {
      return success(await store.tags.list(query));
    },
  };
}
