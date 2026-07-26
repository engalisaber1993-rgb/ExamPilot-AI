/**
 * Enterprise Question Engine — Difficulty engine.
 */

import type {
  DifficultyAssessment,
  DifficultyAssessmentInput,
  IDifficultyEngine,
  IQuestionStore,
  IUserInteractionStore,
  QuestionServiceResult,
} from "@/types/question-engine";
import { QuestionDifficulty } from "@/types/question-engine";
import { prismaQuestionStore } from "@/lib/repositories/default-stores";
import { prismaUserInteractionStore } from "@/lib/repositories/default-stores";
import { createServiceError, success, failure } from "./utils/question.utils";

const DIFFICULTY_ORDER = [
  QuestionDifficulty.VERY_EASY,
  QuestionDifficulty.EASY,
  QuestionDifficulty.MEDIUM,
  QuestionDifficulty.HARD,
  QuestionDifficulty.VERY_HARD,
  QuestionDifficulty.EXPERT,
];

export function createDifficultyEngine(
  store: IQuestionStore = prismaQuestionStore,
  interactions: IUserInteractionStore = prismaUserInteractionStore
): IDifficultyEngine {
  return {
    async assess(input) {
      const factors = buildFactors(input);
      const score = factors.reduce((sum, f) => sum + f.weight * f.value, 0);
      const index = Math.min(Math.floor(score * DIFFICULTY_ORDER.length), DIFFICULTY_ORDER.length - 1);

      return success({
        questionId: input.questionId,
        assessedDifficulty: DIFFICULTY_ORDER[index] ?? QuestionDifficulty.MEDIUM,
        confidence: input.historicalAccuracy !== undefined ? 0.8 : 0.5,
        factors,
      });
    },

    async calibrate(questionId) {
      const result = await store.findById(questionId);
      if (!result.success) return result as QuestionServiceResult<DifficultyAssessment>;
      if (!result.data) {
        return failure(createServiceError("NOT_FOUND", `Question ${questionId} not found`));
      }

      const attempts = await interactions.listAttempts("", { topicId: result.data.context.topic });
      const accuracy =
        attempts.success && attempts.data.length
          ? attempts.data.filter((a) => a.correct).length / attempts.data.length
          : undefined;

      return createDifficultyEngine(store, interactions).assess({
        questionId,
        type: result.data.type,
        estimatedTimeSeconds: result.data.estimatedTimeSeconds,
        historicalAccuracy: accuracy,
      });
    },

    async recommendDifficulty(userId, topicId) {
      const attempts = await interactions.listAttempts(userId, { topicId });
      if (!attempts.success) return attempts as QuestionServiceResult<string>;

      const recent = attempts.data.slice(-20);
      if (recent.length === 0) return success(QuestionDifficulty.MEDIUM);

      const accuracy = recent.filter((a) => a.correct).length / recent.length;
      if (accuracy >= 0.85) return success(QuestionDifficulty.HARD);
      if (accuracy >= 0.65) return success(QuestionDifficulty.MEDIUM);
      return success(QuestionDifficulty.EASY);
    },
  };
}

function buildFactors(input: DifficultyAssessmentInput) {
  const factors = [
    { name: "estimated_time", weight: 0.3, value: Math.min(input.estimatedTimeSeconds / 180, 1) },
    { name: "question_type", weight: 0.2, value: complexTypeScore(input.type) },
  ];

  if (input.historicalAccuracy !== undefined) {
    factors.push({
      name: "historical_accuracy",
      weight: 0.5,
      value: 1 - input.historicalAccuracy,
    });
  }

  return factors;
}

function complexTypeScore(type: string): number {
  const complex = new Set(["case_study", "scenario", "calculation", "essay", "matching", "ordering"]);
  const moderate = new Set(["multiple_choice", "drag_drop", "hotspot", "table_based"]);
  if (complex.has(type)) return 0.9;
  if (moderate.has(type)) return 0.6;
  return 0.3;
}

export const difficultyEngine = createDifficultyEngine();
