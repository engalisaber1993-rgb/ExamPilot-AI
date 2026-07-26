/**
 * Enterprise Marketplace Platform — category service.
 */

import type { ICategoryService, IMarketplaceStore } from "@/types/marketplace-platform";

import { createCategory } from "../factory/marketplace.factory";
import { notFound, nowIso, success } from "../utils/marketplace.utils";

export function createCategoryService(store: IMarketplaceStore): ICategoryService {
  return {
    async create(input) {
      return success(await store.categories.save(createCategory(input)));
    },

    async update(id, patch) {
      const existing = await store.categories.findById(id);
      if (!existing) return notFound("Category", id);
      return success(await store.categories.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },

    async getById(id) {
      const category = await store.categories.findById(id);
      if (!category) return notFound("Category", id);
      return success(category);
    },

    async list(query) {
      return success(await store.categories.list(query));
    },
  };
}
