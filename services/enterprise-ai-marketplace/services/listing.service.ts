/**
 * Enterprise AI Marketplace — listing service.
 */

import type { IEamEventBus, IEamListingService, IEamStore } from "@/types/enterprise-ai-marketplace";
import { EamEventType, EamListingStatus } from "@/types/enterprise-ai-marketplace";

import { eamNotFound, eamSuccess, generateEamId, nowIso } from "../utils/eam.utils";

type ListingServiceDeps = {
  store: IEamStore;
  eventBus?: IEamEventBus;
};

export function createEamListingService(deps: ListingServiceDeps): IEamListingService {
  const { store, eventBus } = deps;

  return {
    async create(input) {
      const listing = {
        ...input,
        id: generateEamId(),
        averageRating: 0,
        reviewCount: 0,
        downloadCount: 0,
        purchaseCount: 0,
        wishlistCount: 0,
        aiTags: input.aiTags ?? [],
        aiKeywords: input.aiKeywords ?? [],
        recommendedAudience: input.recommendedAudience ?? [],
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      const saved = await store.listings.save(listing);
      await eventBus?.publish({
        eventId: generateEamId(),
        type: EamEventType.LISTING_CREATED,
        timestamp: nowIso(),
        listingId: saved.id,
        sellerId: saved.sellerId,
      });
      return eamSuccess(saved);
    },
    async update(id, patch) {
      const existing = await store.listings.findById(id);
      if (!existing) return eamNotFound("Listing", id);
      return eamSuccess(await store.listings.save({ ...existing, ...patch, updatedAt: nowIso() }));
    },
    async getById(id) {
      const listing = await store.listings.findById(id);
      return listing ? eamSuccess(listing) : eamNotFound("Listing", id);
    },
    async getBySlug(slug) {
      const listing = await store.listings.findBySlug(slug);
      return listing ? eamSuccess(listing) : eamNotFound("Listing", slug);
    },
    async list(query) {
      return eamSuccess(await store.listings.list(query));
    },
    async publish(id) {
      const existing = await store.listings.findById(id);
      if (!existing) return eamNotFound("Listing", id);
      const published = await store.listings.save({
        ...existing,
        status: EamListingStatus.PUBLISHED,
        publishedAt: nowIso(),
        updatedAt: nowIso(),
      });
      await eventBus?.publish({
        eventId: generateEamId(),
        type: EamEventType.LISTING_PUBLISHED,
        timestamp: nowIso(),
        listingId: published.id,
      });
      return eamSuccess(published);
    },
    async archive(id) {
      const existing = await store.listings.findById(id);
      if (!existing) return eamNotFound("Listing", id);
      return eamSuccess(
        await store.listings.save({ ...existing, status: EamListingStatus.ARCHIVED, updatedAt: nowIso() })
      );
    },
  };
}
