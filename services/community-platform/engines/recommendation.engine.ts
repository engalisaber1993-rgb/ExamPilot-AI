/**
 * Enterprise Learning Community Platform — recommendation engine.
 */

import type {
  Community,
  CommunityProfile,
  Discussion,
  IRecommendationEngine,
  LearningShare,
  RecommendationCandidate,
  RecommendationQuery,
} from "@/types/community-platform";

export function createRecommendationEngine(): IRecommendationEngine {
  return {
    scoreCommunities(communities, context) {
      return communities.map((c) => ({
        entityType: "community" as const,
        entityId: c.id,
        score: c.memberCount + c.postCount,
        reason: context.certificationIds?.includes(c.certificationRef?.certificationId ?? "")
          ? "certification_match"
          : undefined,
      }));
    },

    scoreMentors(profiles, context) {
      return profiles
        .filter((p) => p.profileType === "mentor")
        .map((p) => ({
          entityType: "mentor" as const,
          entityId: p.id,
          score: p.reputationScore + p.followerCount,
          reason: context.topicIds?.some((t) => p.topicIds.includes(t)) ? "topic_match" : undefined,
        }));
    },

    scoreDiscussions(items, context) {
      return items.map((d) => ({
        entityType: "discussion" as const,
        entityId: d.id,
        score: d.reactionCount + d.replyCount + d.viewCount,
        reason: context.userId === d.authorId ? "own_content" : undefined,
      }));
    },

    scoreResources(shares, context) {
      return shares.map((s) => ({
        entityType: "resource" as const,
        entityId: s.id,
        score: s.viewCount + s.saveCount * 2,
        reason: context.certificationIds?.some((c) => s.certificationIds.includes(c))
          ? "certification_match"
          : undefined,
      }));
    },
  };
}
