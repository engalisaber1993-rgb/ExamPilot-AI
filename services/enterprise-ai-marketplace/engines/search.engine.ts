/**
 * Enterprise AI Marketplace — search and discovery engine.
 */

import type { EamListing, EamSearchDocument } from "@/types/enterprise-ai-marketplace";
import { EamSearchSortMode, type IEamSearchEngine } from "@/types/enterprise-ai-marketplace";
import type { SearchQuery } from "@/types/enterprise-ai-marketplace";

export function createEamSearchEngine(): IEamSearchEngine {
  return {
    tokenize(query: string) {
      return query
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length > 1);
    },

    scoreDocument(doc: EamSearchDocument, tokens: string[]) {
      if (!tokens.length) return 0;
      const haystack = [doc.title, doc.description ?? "", ...doc.keywords, ...doc.aiTags].join(" ").toLowerCase();
      let score = 0;
      for (const token of tokens) {
        if (haystack.includes(token)) score += 10;
        if (doc.title.toLowerCase().includes(token)) score += 20;
      }
      score += (doc.qualityScore ?? 0) * 0.1;
      score += (doc.popularityScore ?? 0) * 0.05;
      return score;
    },

    rankListings(listings: EamListing[], sortMode: typeof EamSearchSortMode[keyof typeof EamSearchSortMode]) {
      const sorted = [...listings];
      switch (sortMode) {
        case EamSearchSortMode.QUALITY:
          return sorted.sort((a, b) => (b.qualityScore ?? 0) - (a.qualityScore ?? 0));
        case EamSearchSortMode.POPULARITY:
          return sorted.sort((a, b) => (b.popularityScore ?? 0) - (a.popularityScore ?? 0));
        case EamSearchSortMode.SUCCESS:
          return sorted.sort((a, b) => (b.successScore ?? 0) - (a.successScore ?? 0));
        case EamSearchSortMode.RATING:
          return sorted.sort((a, b) => b.averageRating - a.averageRating);
        case EamSearchSortMode.PRICE_ASC:
          return sorted.sort((a, b) => a.price.amount - b.price.amount);
        case EamSearchSortMode.PRICE_DESC:
          return sorted.sort((a, b) => b.price.amount - a.price.amount);
        case EamSearchSortMode.RECENT:
          return sorted.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
        case EamSearchSortMode.AI_RANK:
          return sorted.sort(
            (a, b) =>
              (b.qualityScore ?? 0) * 0.3 +
              (b.successScore ?? 0) * 0.4 +
              (b.popularityScore ?? 0) * 0.3 -
              ((a.qualityScore ?? 0) * 0.3 + (a.successScore ?? 0) * 0.4 + (a.popularityScore ?? 0) * 0.3)
          );
        default:
          return sorted;
      }
    },

    buildFacets(listings: EamListing[]) {
      const productKind: Record<string, number> = {};
      const pricingModel: Record<string, number> = {};
      for (const listing of listings) {
        productKind[listing.productKind] = (productKind[listing.productKind] ?? 0) + 1;
        pricingModel[listing.pricingModel] = (pricingModel[listing.pricingModel] ?? 0) + 1;
      }
      return { productKind, pricingModel };
    },

    filterListings(listings: EamListing[], query: SearchQuery) {
      return listings.filter((listing) => {
        if (query.productKinds?.length && !query.productKinds.includes(listing.productKind)) return false;
        if (query.pricingModels?.length && !query.pricingModels.includes(listing.pricingModel)) return false;
        if (query.minQualityScore && (listing.qualityScore ?? 0) < query.minQualityScore) return false;
        if (query.minPrice !== undefined && listing.price.amount < query.minPrice) return false;
        if (query.maxPrice !== undefined && listing.price.amount > query.maxPrice) return false;
        if (query.isFeatured !== undefined && listing.isFeatured !== query.isFeatured) return false;
        if (query.isOfficial !== undefined && listing.isOfficial !== query.isOfficial) return false;
        if (query.q) {
          const tokens = this.tokenize(query.q);
          const haystack = [listing.title, listing.description ?? "", ...listing.aiKeywords, ...listing.aiTags]
            .join(" ")
            .toLowerCase();
          if (!tokens.some((t) => haystack.includes(t))) return false;
        }
        return listing.status === "published";
      });
    },
  } as IEamSearchEngine & { filterListings: (listings: EamListing[], query: SearchQuery) => EamListing[] };
}
