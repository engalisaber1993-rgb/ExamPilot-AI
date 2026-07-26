/**
 * Enterprise Marketplace Platform — bookmark service.
 */

import type { IBookmarkService, IMarketplaceStore } from "@/types/marketplace-platform";

import { createBookmark } from "../factory/marketplace.factory";
import { success } from "../utils/marketplace.utils";

export function createBookmarkService(store: IMarketplaceStore): IBookmarkService {
  return {
    async add(userId, productId, notes) {
      const existing = await store.bookmarks.findByUserAndProduct(userId, productId);
      if (existing) return success(existing);
      return success(await store.bookmarks.save(createBookmark(userId, productId, notes)));
    },

    async remove(userId, productId) {
      const existing = await store.bookmarks.findByUserAndProduct(userId, productId);
      if (existing) await store.bookmarks.delete(existing.id);
      return success(undefined as void);
    },

    async list(query) {
      return success(await store.bookmarks.list(query));
    },
  };
}
