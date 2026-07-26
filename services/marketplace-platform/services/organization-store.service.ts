/**
 * Enterprise Marketplace Platform — organization store service.
 */

import type {
  IMarketplaceStore,
  IOrganizationStoreService,
  IStoreEngine,
} from "@/types/marketplace-platform";

import { createOrganizationStore } from "../factory/marketplace.factory";
import { notFound, nowIso, success } from "../utils/marketplace.utils";

export function createOrganizationStoreService(
  store: IMarketplaceStore,
  storeEngine: IStoreEngine
): IOrganizationStoreService {
  return {
    async create(input) {
      const orgStore = createOrganizationStore(input);
      return success(await store.stores.save(orgStore));
    },

    async update(id, patch) {
      const existing = await store.stores.findById(id);
      if (!existing) return notFound("OrganizationStore", id);
      return success(await store.stores.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },

    async getById(id) {
      const orgStore = await store.stores.findById(id);
      if (!orgStore) return notFound("OrganizationStore", id);
      return success(orgStore);
    },

    async getBySlug(slug) {
      const orgStore = await store.stores.findBySlug(slug);
      if (!orgStore) return notFound("OrganizationStore", slug);
      return success(orgStore);
    },

    async list(query) {
      return success(await store.stores.list(query));
    },

    async setFeaturedProducts(storeId, productIds) {
      const existing = await store.stores.findById(storeId);
      if (!existing) return notFound("OrganizationStore", storeId);
      return success(
        await store.stores.save({
          ...existing,
          featuredProductIds: productIds,
          updatedAt: nowIso(),
        })
      );
    },
  };
}
