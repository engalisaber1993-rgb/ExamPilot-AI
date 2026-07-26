/**
 * Enterprise Learning Community Platform — search engine.
 */

import type { ISearchEngine, SearchDocument, SearchQuery } from "@/types/community-platform";

export function createSearchEngine(): ISearchEngine {
  return {
    tokenize(query) {
      return query
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length > 1);
    },

    scoreDocument(doc, tokens) {
      const text = `${doc.title ?? ""} ${doc.body} ${doc.tags.join(" ")}`.toLowerCase();
      return tokens.reduce((score, token) => (text.includes(token) ? score + 1 : score), 0);
    },

    filterDocuments(docs, query) {
      let filtered = docs;
      if (query.entityTypes?.length) {
        filtered = filtered.filter((d) => query.entityTypes!.includes(d.entityType));
      }
      if (query.certificationId) {
        filtered = filtered.filter((d) => d.certificationIds.includes(query.certificationId!));
      }
      if (query.communityId) {
        filtered = filtered.filter((d) => d.communityId === query.communityId);
      }
      return filtered;
    },

    buildSearchDocument(entityType, entity) {
      return {
        id: String(entity.id ?? ""),
        entityType,
        entityId: String(entity.id ?? ""),
        title: entity.title as string | undefined,
        body: String(entity.body ?? entity.description ?? entity.name ?? ""),
        tags: (entity.expertiseTags as string[]) ?? [],
        certificationIds: (entity.certificationIds as string[]) ?? [],
        topicIds: (entity.topicIds as string[]) ?? [],
        authorId: entity.authorId as string | undefined,
        communityId: entity.communityId as string | undefined,
        trendingScore: Number(entity.trendingScore ?? 0),
        publishedAt: entity.createdAt as string | undefined,
      };
    },
  };
}
