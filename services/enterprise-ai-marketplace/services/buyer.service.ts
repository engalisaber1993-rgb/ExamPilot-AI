/**
 * Enterprise AI Marketplace — buyer experience services.
 */

import type {
  EnterpriseAiMarketplaceConfig,
  IEamCompareService,
  IEamLibraryService,
  IEamRecentlyViewedService,
  IEamRecommendationService,
  IEamStore,
  IEamWishlistService,
} from "@/types/enterprise-ai-marketplace";
import { EamErrorCode, EamListingStatus } from "@/types/enterprise-ai-marketplace";

import { eamFailure, eamNotFound, eamSuccess, generateEamId, nowIso } from "../utils/eam.utils";

export function createEamWishlistService(store: IEamStore): IEamWishlistService {
  return {
    async add(userId, listingId) {
      const listing = await store.listings.findById(listingId);
      if (!listing) return eamNotFound("Listing", listingId);
      const entry = await store.wishlists.save({
        id: generateEamId(),
        userId,
        listingId,
        addedAt: nowIso(),
      });
      await store.listings.save({
        ...listing,
        wishlistCount: listing.wishlistCount + 1,
        updatedAt: nowIso(),
      });
      return eamSuccess(entry);
    },
    async remove(userId, listingId) {
      const entry = await store.wishlists.findByUserAndListing(userId, listingId);
      if (!entry) return eamNotFound("Wishlist entry", `${userId}/${listingId}`);
      await store.wishlists.delete(entry.id);
      const listing = await store.listings.findById(listingId);
      if (listing && listing.wishlistCount > 0) {
        await store.listings.save({ ...listing, wishlistCount: listing.wishlistCount - 1, updatedAt: nowIso() });
      }
      return eamSuccess(undefined);
    },
    async list(query) {
      return eamSuccess(await store.wishlists.list(query));
    },
  };
}

export function createEamCompareService(
  store: IEamStore,
  config: EnterpriseAiMarketplaceConfig
): IEamCompareService {
  return {
    async add(userId, listingId) {
      const count = await store.compare.countByUser(userId);
      if (count >= config.compareMaxItems) {
        return eamFailure({
          code: EamErrorCode.COMPARE_LIMIT_EXCEEDED,
          message: `Compare limit of ${config.compareMaxItems} items exceeded`,
        });
      }
      const listing = await store.listings.findById(listingId);
      if (!listing) return eamNotFound("Listing", listingId);
      const entry = await store.compare.save({
        id: generateEamId(),
        userId,
        listingId,
        addedAt: nowIso(),
      });
      return eamSuccess(entry);
    },
    async remove(userId, listingId) {
      const entry = await store.compare.findByUserAndListing(userId, listingId);
      if (!entry) return eamNotFound("Compare entry", `${userId}/${listingId}`);
      await store.compare.delete(entry.id);
      return eamSuccess(undefined);
    },
    async list(query) {
      const entries = await store.compare.listByUser(query.userId);
      const listings = (
        await Promise.all(entries.map((e) => store.listings.findById(e.listingId)))
      ).filter(Boolean) as NonNullable<Awaited<ReturnType<typeof store.listings.findById>>>[];
      return eamSuccess(listings);
    },
  };
}

export function createEamRecentlyViewedService(store: IEamStore): IEamRecentlyViewedService {
  return {
    async record(userId, listingId) {
      const listing = await store.listings.findById(listingId);
      if (!listing) return eamNotFound("Listing", listingId);
      return eamSuccess(await store.recentlyViewed.upsert(userId, listingId));
    },
    async list(userId, limit = 20) {
      const result = await store.recentlyViewed.list({ userId, pageSize: limit });
      return eamSuccess(result.items);
    },
  };
}

export function createEamLibraryService(store: IEamStore): IEamLibraryService {
  return {
    async add(entry) {
      const listing = await store.listings.findById(entry.listingId);
      if (!listing) return eamNotFound("Listing", entry.listingId);
      const saved = await store.library.save({ ...entry, id: generateEamId() });
      return eamSuccess(saved);
    },
    async updateProgress(userId, listingId, progressPct) {
      const existing = await store.library.findByUserAndListing(userId, listingId);
      if (!existing) return eamNotFound("Library entry", `${userId}/${listingId}`);
      return eamSuccess(
        await store.library.save({
          ...existing,
          progressPct,
          lastAccessAt: nowIso(),
        })
      );
    },
    async list(query) {
      return eamSuccess(await store.library.list(query));
    },
  };
}

export function createEamRecommendationService(store: IEamStore): IEamRecommendationService {
  return {
    async getForUser(query) {
      const result = await store.listings.list({
        status: EamListingStatus.PUBLISHED,
        pageSize: query.limit ?? 10,
      });
      const candidates = result.items
        .filter((l) => !query.excludeListingIds?.includes(l.id))
        .map((l) => ({
          listingId: l.id,
          score: (l.successScore ?? 0) * 0.5 + (l.qualityScore ?? 0) * 0.3 + l.averageRating * 4,
          reason: "AI-ranked based on quality and success prediction",
          sortMode: "ai_rank" as const,
        }))
        .sort((a, b) => b.score - a.score)
        .slice(0, query.limit ?? 10);
      return eamSuccess(candidates);
    },
    async getRelated(listingId, limit = 5) {
      const source = await store.listings.findById(listingId);
      if (!source) return eamNotFound("Listing", listingId);
      const result = await store.listings.list({
        status: EamListingStatus.PUBLISHED,
        productKind: source.productKind,
        pageSize: 50,
      });
      const candidates = result.items
        .filter((l) => l.id !== listingId)
        .map((l) => ({
          listingId: l.id,
          score: l.productKind === source.productKind ? 80 : 40,
          reason: "Related product in same category",
          sortMode: "relevance" as const,
        }))
        .slice(0, limit);
      return eamSuccess(candidates);
    },
    async getContinueLearning(userId) {
      const result = await store.library.list({ userId, inProgress: true, pageSize: 10 });
      return eamSuccess(result.items);
    },
  };
}
