/**
 * Enterprise Marketplace Platform — product engine.
 */

import type {
  IProductEngine,
  MarketplaceProduct,
  ProductVersion,
  SearchDocument,
} from "@/types/marketplace-platform";
import { ProductStatus } from "@/types/marketplace-platform";

import { success, validationFailed } from "../utils/marketplace.utils";

export function createProductEngine(): IProductEngine {
  return {
    validatePublish(product) {
      if (!product.title?.trim()) {
        return validationFailed("Product title is required");
      }
      if (!product.slug?.trim()) {
        return validationFailed("Product slug is required");
      }
      if (product.status === ProductStatus.PUBLISHED) {
        return validationFailed("Product is already published");
      }
      return success(undefined as void);
    },

    computeTrendingScore(product) {
      const ratingWeight = product.averageRating * 10;
      const purchaseWeight = Math.log10(product.purchaseCount + 1) * 20;
      const downloadWeight = Math.log10(product.downloadCount + 1) * 10;
      const recencyWeight = product.publishedAt
        ? Math.max(0, 100 - (Date.now() - new Date(product.publishedAt).getTime()) / 86400000)
        : 0;
      return Math.round(ratingWeight + purchaseWeight + downloadWeight + recencyWeight);
    },

    buildSearchDocument(product) {
      return {
        productId: product.id,
        title: product.title,
        description: product.description,
        productType: product.productType,
        sellerId: product.sellerId,
        categoryIds: product.categoryIds,
        tagIds: product.tagIds,
        keywords: product.aiMetadata?.keywords ?? [],
        visibility: product.visibility,
        status: product.status,
        averageRating: product.averageRating,
        trendingScore: product.trendingScore,
        publishedAt: product.publishedAt,
      };
    },

    mergeVersion(product, version) {
      return {
        ...product,
        currentVersionId: version.id,
        contentRef: version.contentRef,
        aiMetadata: version.aiMetadata ?? product.aiMetadata,
      };
    },
  };
}
