/**
 * Community platform — AI enrichment adapter (contracts only, no AI implementation).
 */

import type { ICommunityAiEnrichmentAdapter } from "@/types/community-platform";

import { success } from "../utils/community.utils";

export function createCommunityAiEnrichmentAdapter(): ICommunityAiEnrichmentAdapter {
  return {
    async requestEnrichment(request) {
      return success({ contentId: request.contentId });
    },
    async detectTrending(_communityId) {
      return success([]);
    },
    async suggestTags(contentId) {
      return success({ contentId, suggestedTags: [], suggestedTopicIds: [], suggestedCertificationIds: [], confidence: 0 });
    },
    async suggestCategories(contentId) {
      return success({ contentId, suggestedCommunityIds: [], suggestedCategory: "general", confidence: 0 });
    },
    async recommendCommunities(_userId) {
      return success([]);
    },
    async recommendMentors(_userId) {
      return success([]);
    },
    async recommendDiscussions(_userId) {
      return success([]);
    },
    async recommendResources(_userId) {
      return success([]);
    },
    async integrateKnowledgeGraph(_contentId) {
      return success({});
    },
  };
}
