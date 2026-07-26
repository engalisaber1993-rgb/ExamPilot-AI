/**
 * Enterprise AI Tutor Platform — Weak area detection engine.
 */

import type { IWeakAreaEngine, TutorContext, WeakAreaSignal } from "@/types/ai-tutor";
import { WeakAreaSeverity } from "@/types/ai-tutor";
import type { AiTutorConfig } from "@/types/ai-tutor";

export function createWeakAreaEngine(
  config: Pick<AiTutorConfig, "weakAreaThreshold"> = { weakAreaThreshold: 70 }
): IWeakAreaEngine {
  return {
    detect(context, topicId, domainId) {
      const signals: WeakAreaSignal[] = [];
      const attempts = context.recentAttempts;

      const topicFilter = topicId ? [topicId] : context.weakTopicIds;
      const relevantTopicIds = new Set(topicFilter);

      if (topicId && !context.weakTopicIds.includes(topicId)) {
        const topicAttempts = attempts.filter((a) => a.topicId === topicId);
        if (topicAttempts.length >= 2) {
          const accuracy =
            (topicAttempts.filter((a) => a.correct).length / topicAttempts.length) * 100;
          if (accuracy < config.weakAreaThreshold) {
            relevantTopicIds.add(topicId);
          }
        }
      }

      for (const id of relevantTopicIds) {
        const topicAttempts = attempts.filter((a) => a.topicId === id);
        const total = topicAttempts.length || 1;
        const correct = topicAttempts.filter((a) => a.correct).length;
        const accuracy = topicAttempts.length
          ? Math.round((correct / total) * 100)
          : 0;

        if (domainId && topicAttempts.length > 0) {
          const domainMatch = topicAttempts.some((a) => a.domainId === domainId);
          if (!domainMatch && topicId !== id) continue;
        }

        signals.push({
          topicId: id,
          topicName: id,
          domainId: topicAttempts[0]?.domainId ?? domainId,
          severity: classifySeverity(accuracy),
          accuracy,
          attemptsCount: topicAttempts.length,
          rationale: buildRationale(accuracy, topicAttempts.length),
        });
      }

      if (signals.length === 0 && topicId) {
        signals.push({
          topicId,
          topicName: topicId,
          domainId,
          severity: WeakAreaSeverity.NONE,
          accuracy: 100,
          attemptsCount: 0,
          rationale: "Insufficient attempt data — monitor during practice.",
        });
      }

      return signals;
    },
  };
}

function classifySeverity(accuracy: number): WeakAreaSeverity {
  if (accuracy >= 85) return WeakAreaSeverity.NONE;
  if (accuracy >= 70) return WeakAreaSeverity.MILD;
  if (accuracy >= 50) return WeakAreaSeverity.MODERATE;
  return WeakAreaSeverity.SEVERE;
}

function buildRationale(accuracy: number, attempts: number): string {
  if (attempts === 0) {
    return "No attempts recorded yet for this topic.";
  }
  if (accuracy < 50) {
    return `Critical weak area — ${accuracy}% accuracy across ${attempts} attempts. Prioritize remediation.`;
  }
  if (accuracy < 70) {
    return `Moderate weakness detected — ${accuracy}% accuracy. Targeted review recommended.`;
  }
  return `Performance acceptable at ${accuracy}% but room for improvement.`;
}

export const weakAreaEngine = createWeakAreaEngine();
