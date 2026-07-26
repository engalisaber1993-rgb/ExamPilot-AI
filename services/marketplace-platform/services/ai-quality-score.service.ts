/**
 * Enterprise Marketplace Platform — AI quality score service (contract only).
 */

import type {
  IAiQualityScoreService,
  IMarketplaceAiProcessingAdapter,
  IMarketplaceStore,
  IProductService,
} from "@/types/marketplace-platform";

import { notFound, nowIso, success } from "../utils/marketplace.utils";

type AiQualityScoreServiceDeps = {
  store: IMarketplaceStore;
  productService: IProductService;
  aiProcessingAdapter: IMarketplaceAiProcessingAdapter;
};

export function createAiQualityScoreService(
  deps: AiQualityScoreServiceDeps
): IAiQualityScoreService {
  const { store, productService, aiProcessingAdapter } = deps;

  return {
    async requestEnrichment(request) {
      return aiProcessingAdapter.requestEnrichment(request);
    },

    async getSnapshot(productId) {
      const product = await store.products.findById(productId);
      if (!product) return notFound("Product", productId);
      return success(product.aiMetadata ?? null);
    },

    async applySnapshot(productId, snapshot) {
      const productResult = await productService.getById(productId);
      if (!productResult.success) return productResult;

      return productService.update(productId, {
        aiMetadata: snapshot,
        qualityScore: snapshot.qualityScore,
        qualityBand: snapshot.qualityBand,
        tagIds: [
          ...new Set([
            ...productResult.data.tagIds,
            ...snapshot.suggestedTags.map((t) => t),
          ]),
        ],
        categoryIds: [
          ...new Set([
            ...productResult.data.categoryIds,
            ...snapshot.suggestedCategoryIds,
          ]),
        ],
        updatedAt: nowIso(),
      });
    },
  };
}
