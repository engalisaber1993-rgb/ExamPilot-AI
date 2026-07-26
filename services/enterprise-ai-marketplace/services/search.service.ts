/**
 * Enterprise AI Marketplace — search service.
 */

import type { IEamSearchEngine, IEamSearchService, IEamStore } from "@/types/enterprise-ai-marketplace";
import { EamListingStatus, EamSearchSortMode } from "@/types/enterprise-ai-marketplace";

import { eamNotFound, eamSuccess } from "../utils/eam.utils";
import { createEamSearchEngine } from "../engines/search.engine";

type SearchEngineWithFilter = ReturnType<typeof createEamSearchEngine> & {
  filterListings: (listings: import("@/types/enterprise-ai-marketplace").EamListing[], query: import("@/types/enterprise-ai-marketplace").SearchQuery) => import("@/types/enterprise-ai-marketplace").EamListing[];
};

export function createEamSearchService(
  store: IEamStore,
  searchEngine: IEamSearchEngine = createEamSearchEngine()
): IEamSearchService {
  const engine = searchEngine as SearchEngineWithFilter;

  return {
    async search(query) {
      const result = await store.listings.list({ status: EamListingStatus.PUBLISHED, pageSize: 1000 });
      let listings = engine.filterListings ? engine.filterListings(result.items, query) : result.items;

      if (query.q) {
        const tokens = searchEngine.tokenize(query.q);
        listings = listings
          .map((listing) => ({
            listing,
            score: searchEngine.scoreDocument(
              {
                listingId: listing.id,
                title: listing.title,
                description: listing.description,
                productKind: listing.productKind,
                sellerId: listing.sellerId,
                categoryIds: listing.categoryIds,
                tagIds: listing.tagIds,
                keywords: listing.aiKeywords,
                aiTags: listing.aiTags,
                status: listing.status,
                qualityScore: listing.qualityScore,
                popularityScore: listing.popularityScore,
                successScore: listing.successScore,
                averageRating: listing.averageRating,
                priceCents: Math.round(listing.price.amount * 100),
                publishedAt: listing.publishedAt,
              },
              tokens
            ),
          }))
          .sort((a, b) => b.score - a.score)
          .map((x) => x.listing);
      } else {
        listings = searchEngine.rankListings(listings, query.sortMode ?? EamSearchSortMode.AI_RANK);
      }

      const page = query.page ?? 1;
      const pageSize = query.pageSize ?? 20;
      const start = (page - 1) * pageSize;
      const paged = listings.slice(start, start + pageSize);

      return eamSuccess({
        listings: paged,
        sortMode: query.sortMode ?? EamSearchSortMode.AI_RANK,
        total: listings.length,
        facets: searchEngine.buildFacets(listings),
      });
    },
    async reindex(listingId) {
      const listing = await store.listings.findById(listingId);
      if (!listing) return eamNotFound("Listing", listingId);
      await store.searchIndex.save({
        id: listingId,
        listingId,
        title: listing.title,
        description: listing.description,
        productKind: listing.productKind,
        sellerId: listing.sellerId,
        categoryIds: listing.categoryIds,
        tagIds: listing.tagIds,
        keywords: listing.aiKeywords,
        aiTags: listing.aiTags,
        status: listing.status,
        qualityScore: listing.qualityScore,
        popularityScore: listing.popularityScore,
        successScore: listing.successScore,
        averageRating: listing.averageRating,
        priceCents: Math.round(listing.price.amount * 100),
        publishedAt: listing.publishedAt,
      });
      return eamSuccess(undefined);
    },
  };
}
