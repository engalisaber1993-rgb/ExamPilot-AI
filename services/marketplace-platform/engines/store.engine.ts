/**
 * Enterprise Marketplace Platform — store engine.
 */

import type {
  CatalogListing,
  IStoreEngine,
  OrganizationStore,
  MarketplaceProduct,
} from "@/types/marketplace-platform";
import { CatalogSortMode } from "@/types/marketplace-platform";

import { success, validationFailed } from "../utils/marketplace.utils";

export function createStoreEngine(): IStoreEngine {
  return {
    async computeStoreMetrics(store) {
      return {
        productCount: store.productCount,
        followerCount: store.followerCount,
      };
    },

    validateStoreVisibility(store) {
      if (!store.isPublic && !store.isVerified) {
        return validationFailed("Store must be public or verified to be discoverable");
      }
      return success(undefined as void);
    },

    buildStoreCatalog(storeId, products) {
      const storeProducts = products.filter((p) => p.storeId === storeId);
      return {
        products: storeProducts,
        sortMode: CatalogSortMode.RECENTLY_PUBLISHED,
        total: storeProducts.length,
      };
    },
  };
}
