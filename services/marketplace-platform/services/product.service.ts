/**
 * Enterprise Marketplace Platform — product service.
 */

import type {
  IMarketplaceEventBus,
  IMarketplaceStore,
  IModerationEngine,
  IProductEngine,
  IProductService,
} from "@/types/marketplace-platform";
import {
  MarketplaceEventType,
  ProductStatus,
} from "@/types/marketplace-platform";

import { createMarketplaceProduct } from "../factory/marketplace.factory";
import { generateEntityId, generateEventId, notFound, nowIso, success } from "../utils/marketplace.utils";

type ProductServiceDeps = {
  store: IMarketplaceStore;
  productEngine: IProductEngine;
  moderationEngine: IModerationEngine;
  eventBus?: IMarketplaceEventBus;
};

export function createProductService(deps: ProductServiceDeps): IProductService {
  const { store, productEngine, moderationEngine, eventBus } = deps;

  return {
    async create(input) {
      const product = createMarketplaceProduct({
        title: input.title,
        slug: input.slug,
        sellerId: input.sellerId,
        sellerType: input.sellerType,
        productType: input.productType,
        visibility: input.visibility,
        priceAmount: input.price.amount,
        currency: input.price.currency,
      });

      const saved = {
        ...product,
        ...input,
        averageRating: 0,
        reviewCount: 0,
        downloadCount: 0,
        purchaseCount: 0,
        wishlistCount: 0,
        trendingScore: 0,
      };

      const result = await store.products.save(saved);

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.PRODUCT_CREATED,
        timestamp: nowIso(),
        productId: result.id,
        sellerId: result.sellerId,
      });

      return success(result);
    },

    async update(id, patch) {
      const existing = await store.products.findById(id);
      if (!existing) return notFound("Product", id);
      const updated = await store.products.save({ ...existing, ...patch, updatedAt: nowIso() });

      await eventBus?.publish({
        eventId: generateEntityId(),
        type: MarketplaceEventType.PRODUCT_UPDATED,
        timestamp: nowIso(),
        productId: updated.id,
      });

      return success(updated);
    },

    async getById(id) {
      const product = await store.products.findById(id);
      if (!product) return notFound("Product", id);
      return success(product);
    },

    async getBySlug(slug) {
      const product = await store.products.findBySlug(slug);
      if (!product) return notFound("Product", slug);
      return success(product);
    },

    async list(query) {
      return success(await store.products.list(query));
    },

    async publish(id) {
      const existing = await store.products.findById(id);
      if (!existing) return notFound("Product", id);

      const validation = productEngine.validatePublish(existing);
      if (!validation.success) return validation;

      const status = moderationEngine.requiresModeration(existing)
        ? ProductStatus.PENDING_REVIEW
        : ProductStatus.PUBLISHED;

      const trendingScore = productEngine.computeTrendingScore(existing);
      const updated = await store.products.save({
        ...existing,
        status,
        trendingScore,
        publishedAt: status === ProductStatus.PUBLISHED ? nowIso() : existing.publishedAt,
        updatedAt: nowIso(),
      });

      if (status === ProductStatus.PUBLISHED) {
        await store.searchIndex.save(productEngine.buildSearchDocument(updated));
        await eventBus?.publish({
          eventId: generateEventId(),
          type: MarketplaceEventType.PRODUCT_PUBLISHED,
          timestamp: nowIso(),
          productId: updated.id,
          sellerId: updated.sellerId,
        });
      }

      return success(updated);
    },

    async archive(id) {
      const existing = await store.products.findById(id);
      if (!existing) return notFound("Product", id);

      const updated = await store.products.save({
        ...existing,
        status: ProductStatus.ARCHIVED,
        updatedAt: nowIso(),
      });

      await store.searchIndex.delete(id);
      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.PRODUCT_ARCHIVED,
        timestamp: nowIso(),
        productId: id,
      });

      return success(updated);
    },
  };
}
