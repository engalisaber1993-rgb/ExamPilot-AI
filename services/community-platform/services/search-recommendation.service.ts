/**
 * Enterprise Learning Community Platform — search, recommendation, AI tagging, trending services.
 */

import type {
  ICommunityAiEnrichmentAdapter,
  ICommunityStore,
  IAiTaggingService,
  IRecommendationEngine,
  IRecommendationService,
  ISearchEngine,
  ISearchService,
  ITrendingService,
} from "@/types/community-platform";

import { paginate, success } from "../utils/community.utils";

type SearchServiceDeps = {
  store: ICommunityStore;
  searchEngine: ISearchEngine;
};

export function createSearchService(deps: SearchServiceDeps): ISearchService {
  const { store, searchEngine } = deps;

  return {
    async search(query) {
      const tokens = searchEngine.tokenize(query.query);
      const docs = searchEngine.filterDocuments(await store.searchIndex.listAll(), query);
      const scored = docs
        .map((doc) => ({ doc, score: searchEngine.scoreDocument(doc, tokens) }))
        .filter((s) => s.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((s) => s.doc);
      return success(paginate(scored, query));
    },
    async reindex(entityType, entityId) {
      const doc = searchEngine.buildSearchDocument(entityType, { id: entityId, body: "" });
      return success(await store.searchIndex.save(doc));
    },
    async removeFromIndex(entityId) {
      await store.searchIndex.delete(entityId);
      return success(undefined as void);
    },
  };
}

type RecommendationServiceDeps = {
  store: ICommunityStore;
  recommendationEngine: IRecommendationEngine;
  aiEnrichmentAdapter?: ICommunityAiEnrichmentAdapter;
};

export function createRecommendationService(deps: RecommendationServiceDeps): IRecommendationService {
  const { store, recommendationEngine, aiEnrichmentAdapter } = deps;

  return {
    async getCommunities(query) {
      if (aiEnrichmentAdapter) {
        const aiResult = await aiEnrichmentAdapter.recommendCommunities(query.userId);
        if (aiResult.success && aiResult.data.length > 0) return aiResult;
      }
      const communities = (await store.communities.list({ pageSize: query.limit ?? 20 })).items;
      return success(recommendationEngine.scoreCommunities(communities, query));
    },
    async getMentors(query) {
      if (aiEnrichmentAdapter) {
        const aiResult = await aiEnrichmentAdapter.recommendMentors(query.userId);
        if (aiResult.success && aiResult.data.length > 0) return aiResult;
      }
      const profiles = (await store.profiles.list({ pageSize: query.limit ?? 20 })).items;
      return success(recommendationEngine.scoreMentors(profiles, query));
    },
    async getDiscussions(query) {
      if (aiEnrichmentAdapter) {
        const aiResult = await aiEnrichmentAdapter.recommendDiscussions(query.userId);
        if (aiResult.success && aiResult.data.length > 0) return aiResult;
      }
      const discussions = (await store.discussions.list({ pageSize: query.limit ?? 20 })).items;
      return success(recommendationEngine.scoreDiscussions(discussions, query));
    },
    async getResources(query) {
      if (aiEnrichmentAdapter) {
        const aiResult = await aiEnrichmentAdapter.recommendResources(query.userId);
        if (aiResult.success && aiResult.data.length > 0) return aiResult;
      }
      const shares = (await store.learningShares.list({ pageSize: query.limit ?? 20 })).items;
      return success(recommendationEngine.scoreResources(shares, query));
    },
  };
}

export function createAiTaggingService(
  aiEnrichmentAdapter: ICommunityAiEnrichmentAdapter
): IAiTaggingService {
  return {
    async requestEnrichment(request) {
      return aiEnrichmentAdapter.requestEnrichment(request);
    },
    async autoTag(contentId) {
      return aiEnrichmentAdapter.suggestTags(contentId);
    },
    async autoCategorize(contentId) {
      return aiEnrichmentAdapter.suggestCategories(contentId);
    },
  };
}

export function createTrendingService(
  aiEnrichmentAdapter: ICommunityAiEnrichmentAdapter
): ITrendingService {
  return {
    async detect(query) {
      return aiEnrichmentAdapter.detectTrending(query?.communityId);
    },
    async getHashtagTrends(_query) {
      return success([]);
    },
  };
}
