/**
 * Enterprise Marketplace Platform — wishlist service.
 */

import type { IMarketplaceStore, IProductService, IWishlistService } from "@/types/marketplace-platform";
import { MarketplaceErrorCode } from "@/types/marketplace-platform";

import { createWishlistEntry } from "../factory/marketplace.factory";
import { failure, nowIso, success } from "../utils/marketplace.utils";

type WishlistServiceDeps = {
  store: IMarketplaceStore;
  productService: IProductService;
};

export function createWishlistService(deps: WishlistServiceDeps): IWishlistService {
  const { store, productService } = deps;

  return {
    async add(userId, productId) {
      const existing = await store.wishlists.findByUserAndProduct(userId, productId);
      if (existing) {
        return failure({
          code: MarketplaceErrorCode.DUPLICATE,
          message: "Product already in wishlist",
        });
      }

      const productResult = await productService.getById(productId);
      if (!productResult.success) return productResult;

      const entry = await store.wishlists.save(createWishlistEntry(userId, productId));

      await productService.update(productId, {
        wishlistCount: productResult.data.wishlistCount + 1,
        updatedAt: nowIso(),
      });

      return success(entry);
    },

    async remove(userId, productId) {
      const existing = await store.wishlists.findByUserAndProduct(userId, productId);
      if (!existing) return success(undefined as void);

      await store.wishlists.delete(existing.id);

      const productResult = await productService.getById(productId);
      if (productResult.success) {
        await productService.update(productId, {
          wishlistCount: Math.max(0, productResult.data.wishlistCount - 1),
          updatedAt: nowIso(),
        });
      }

      return success(undefined as void);
    },

    async list(query) {
      return success(await store.wishlists.list(query));
    },

    async isWishlisted(userId, productId) {
      const existing = await store.wishlists.findByUserAndProduct(userId, productId);
      return success(existing !== null);
    },
  };
}
