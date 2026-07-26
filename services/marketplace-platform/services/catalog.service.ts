/**
 * Enterprise Marketplace Platform — catalog discovery service.
 */

import type { CatalogQuery, ICatalogService, IMarketplaceStore, IRecommendationEngine } from "@/types/marketplace-platform";
import { CatalogSortMode, ProductStatus } from "@/types/marketplace-platform";

import { generateEntityId, nowIso, success } from "../utils/marketplace.utils";

type CatalogServiceDeps = {
  store: IMarketplaceStore;
  recommendationEngine: IRecommendationEngine;
};

export function createCatalogService(deps: CatalogServiceDeps): ICatalogService {
  const { store, recommendationEngine } = deps;

  async function buildListing(sortMode: CatalogSortMode, query: CatalogQuery = {}) {
    const result = await store.products.list({
      ...query,
      status: ProductStatus.PUBLISHED,
      pageSize: query.pageSize ?? 50,
    });

    const ranked = recommendationEngine.rankByMode(result.items, sortMode);
    return {
      products: ranked,
      sortMode,
      total: result.total,
    };
  }

  return {
    async list(query) {
      const sortMode = query?.sortMode ?? CatalogSortMode.RECOMMENDED;
      return success(await buildListing(sortMode, query));
    },

    async getFeatured(placementKey) {
      const placements = await store.featured.listActive(placementKey);
      const products = [];

      for (const placement of placements) {
        const product = await store.products.findById(placement.productId);
        if (product && product.status === ProductStatus.PUBLISHED) {
          products.push(product);
        }
      }

      return success(products);
    },

    async getTopRated(query) {
      return success(await buildListing(CatalogSortMode.TOP_RATED, query));
    },

    async getTrending(query) {
      return success(await buildListing(CatalogSortMode.TRENDING, query));
    },

    async getRecentlyPublished(query) {
      return success(await buildListing(CatalogSortMode.RECENTLY_PUBLISHED, query));
    },

    async setFeaturedPlacement(input) {
      const now = nowIso();
      const placement = {
        ...input,
        id: generateEntityId(),
        createdAt: now,
        updatedAt: now,
      };
      return success(await store.featured.save(placement));
    },
  };
}
