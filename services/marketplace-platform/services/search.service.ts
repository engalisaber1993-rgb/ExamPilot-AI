/**
 * Enterprise Marketplace Platform — search service.
 */

import type {
  IMarketplaceStore,
  IProductEngine,
  ISearchEngine,
  ISearchService,
} from "@/types/marketplace-platform";
import { ProductStatus } from "@/types/marketplace-platform";

import { notFound, paginate, success } from "../utils/marketplace.utils";

type SearchServiceDeps = {
  store: IMarketplaceStore;
  searchEngine: ISearchEngine;
  productEngine: IProductEngine;
};

export function createSearchService(deps: SearchServiceDeps): ISearchService {
  const { store, searchEngine, productEngine } = deps;

  return {
    async search(query) {
      const tokens = searchEngine.tokenize(query.query);
      const docs = await store.searchIndex.listAll();
      const filtered = searchEngine.filterDocuments(docs, query);

      const scored = filtered
        .map((doc) => ({
          doc,
          score: searchEngine.scoreDocument(doc, tokens),
        }))
        .filter((entry) => entry.score > 0)
        .sort((a, b) => b.score - a.score);

      const products = [];
      for (const { doc } of scored) {
        const product = await store.products.findById(doc.productId);
        if (product && product.status === ProductStatus.PUBLISHED) {
          products.push(product);
        }
      }

      return success(paginate(products, query));
    },

    async reindex(productId) {
      const product = await store.products.findById(productId);
      if (!product) return notFound("Product", productId);

      const doc = productEngine.buildSearchDocument(product);
      return success(await store.searchIndex.save(doc));
    },

    async removeFromIndex(productId) {
      await store.searchIndex.delete(productId);
      return success(undefined as void);
    },
  };
}
