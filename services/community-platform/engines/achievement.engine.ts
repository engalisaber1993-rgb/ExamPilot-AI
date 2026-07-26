/**
 * Enterprise Learning Community Platform — achievement engine.
 */

import type {
  AchievementDefinition,
  BadgeDefinition,
  IAchievementEngine,
} from "@/types/community-platform";

import { computeLevel } from "../utils/community.utils";

const XP_BY_ACTION: Record<string, number> = {
  post: 10,
  answer: 15,
  accepted_answer: 50,
  reaction_received: 2,
  peer_review: 20,
  learning_share: 25,
};

export function createAchievementEngine(config?: {
  xpPerPost?: number;
  xpPerAnswer?: number;
  xpPerAcceptedAnswer?: number;
}): IAchievementEngine {
  const xpPerPost = config?.xpPerPost ?? XP_BY_ACTION.post;
  const xpPerAnswer = config?.xpPerAnswer ?? XP_BY_ACTION.answer;
  const xpPerAcceptedAnswer = config?.xpPerAcceptedAnswer ?? XP_BY_ACTION.accepted_answer;

  return {
    checkEligibility(_userId, achievement, stats) {
      const required = (achievement.criteria?.minCount as number) ?? 1;
      const statKey = (achievement.criteria?.statKey as string) ?? "posts";
      return (stats[statKey] ?? 0) >= required;
    },

    computeXpReward(action) {
      if (action === "post") return xpPerPost;
      if (action === "answer") return xpPerAnswer;
      if (action === "accepted_answer") return xpPerAcceptedAnswer;
      return XP_BY_ACTION[action] ?? 5;
    },

    resolveLevel(totalXp) {
      return computeLevel(totalXp);
    },

    shouldAwardBadge(stats, badge) {
      const required = (badge.criteria?.minCount as number) ?? 1;
      const statKey = (badge.criteria?.statKey as string) ?? "contributions";
      return (stats[statKey] ?? 0) >= required;
    },
  };
}
