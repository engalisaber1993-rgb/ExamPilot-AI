/**
 * Enterprise Marketplace Platform — search engine.
 */

import type {
  ISearchEngine,
  SearchDocument,
  SearchQuery,
} from "@/types/marketplace-platform";
import { ProductStatus } from "@/types/marketplace-platform";

export function createSearchEngine(): ISearchEngine {
  return {
    tokenize(query) {
      return query
        .toLowerCase()
        .split(/\s+/)
        .filter((token) => token.length > 1);
    },

    scoreDocument(doc, tokens) {
      if (tokens.length === 0) return 0;

      const haystack = [
        doc.title,
        doc.description ?? "",
        ...doc.keywords,
      ]
        .join(" ")
        .toLowerCase();

      let score = 0;
      for (const token of tokens) {
        if (doc.title.toLowerCase().includes(token)) score += 10;
        if (haystack.includes(token)) score += 3;
      }

      score += doc.averageRating * 2;
      score += doc.trendingScore * 0.1;
      return score;
    },

    filterDocuments(docs, query) {
      let filtered = docs.filter((d) => d.status === ProductStatus.PUBLISHED);

      if (query.productType) {
        filtered = filtered.filter((d) => d.productType === query.productType);
      }
      if (query.categoryId) {
        filtered = filtered.filter((d) => d.categoryIds.includes(query.categoryId!));
      }
      if (query.tagId) {
        filtered = filtered.filter((d) => d.tagIds.includes(query.tagId!));
      }
      if (query.visibility) {
        filtered = filtered.filter((d) => d.visibility === query.visibility);
      }
      if (query.minRating !== undefined) {
        filtered = filtered.filter((d) => d.averageRating >= query.minRating!);
      }

      return filtered;
    },
  };
}
