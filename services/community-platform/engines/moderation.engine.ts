/**
 * Enterprise Learning Community Platform — moderation engine.
 */

import type {
  Answer,
  ContentReport,
  Discussion,
  IModerationEngine,
  ModerationQueueItem,
  Post,
  Question,
  SpamDetectionResult,
} from "@/types/community-platform";
import { ContentStatus, SpamSeverity } from "@/types/community-platform";

const PRIORITY_BY_ENTITY: Record<ModerationQueueItem["entityType"], number> = {
  post: 3,
  question: 4,
  answer: 3,
  discussion: 3,
  comment: 2,
  reply: 2,
  learning_share: 3,
  profile: 5,
  report: 6,
};

const SPAM_SIGNALS = ["buy now", "click here", "free money", "http://", "https://"];

export function createModerationEngine(): IModerationEngine {
  return {
    computePriority(entityType, reason) {
      let priority = PRIORITY_BY_ENTITY[entityType] ?? 1;
      if (reason?.toLowerCase().includes("urgent")) priority += 5;
      if (reason?.toLowerCase().includes("reported")) priority += 3;
      return priority;
    },

    requiresModeration(content) {
      if (content.status === ContentStatus.PENDING_REVIEW) return true;
      if (content.isVerified) return false;
      return content.body.length > 5000;
    },

    evaluateSpam(body) {
      const lower = body.toLowerCase();
      const signals = SPAM_SIGNALS.filter((s) => lower.includes(s));
      const linkCount = (body.match(/https?:\/\//g) ?? []).length;

      let severity: SpamSeverity = SpamSeverity.NONE;
      let recommendedAction: SpamDetectionResult["recommendedAction"] = "allow";

      if (signals.length >= 2 || linkCount >= 3) {
        severity = SpamSeverity.HIGH;
        recommendedAction = "queue";
      } else if (signals.length === 1 || linkCount >= 2) {
        severity = SpamSeverity.MEDIUM;
        recommendedAction = "flag";
      } else if (linkCount >= 1) {
        severity = SpamSeverity.LOW;
        recommendedAction = "allow";
      }

      return {
        contentId: "",
        severity,
        confidence: signals.length > 0 ? 0.7 : 0.2,
        signals,
        recommendedAction,
      };
    },

    canAutoApprove(report) {
      return report.reason !== "harassment" && report.reason !== "spam";
    },
  };
}
