/**
 * Enterprise Question Engine — AI Brain adapter.
 * Exports question attempts and imports progress signals without modifying AI Brain.
 */

import type { QuestionAttempt as BrainQuestionAttempt, ProgressSnapshot } from "@/types/ai-brain";
import type {
  IAiBrainQuestionAdapter,
  QuestionAttemptRecord,
} from "@/types/question-engine";

export function createAiBrainQuestionAdapter(): IAiBrainQuestionAdapter {
  return {
    toBrainAttempts(
      userId: string,
      certificationId: string,
      attempts: QuestionAttemptRecord[]
    ): BrainQuestionAttempt[] {
      return attempts.map((a) => ({
        id: a.id,
        topicId: a.topicId ?? "",
        domainId: a.domainId ?? "",
        certificationId: a.certificationId ?? certificationId,
        correct: a.correct,
        answeredAt: a.answeredAt,
        timeSpentSeconds: a.timeSpentSeconds,
        difficulty: mapDifficulty(a.difficulty),
      }));
    },

    fromBrainSnapshot(snapshot: ProgressSnapshot) {
      const weakTopicIds = snapshot.topics
        .filter((t) => t.accuracy < 70)
        .map((t) => t.topicId);

      const strongTopicIds = snapshot.topics
        .filter((t) => t.accuracy >= 85)
        .map((t) => t.topicId);

      return {
        weakTopicIds,
        strongTopicIds,
        overallAccuracy: snapshot.overallAccuracy,
      };
    },
  };
}

function mapDifficulty(
  difficulty?: string
): "easy" | "medium" | "hard" | undefined {
  if (!difficulty) return undefined;
  if (difficulty.includes("easy")) return "easy";
  if (difficulty.includes("hard") || difficulty.includes("expert")) return "hard";
  return "medium";
}

export const aiBrainQuestionAdapter = createAiBrainQuestionAdapter();
