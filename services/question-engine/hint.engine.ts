/**
 * Enterprise Question Engine — Hint engine.
 */

import type {
  HintRequest,
  HintResponse,
  IHintEngine,
  IQuestionStore,
  QuestionServiceResult,
} from "@/types/question-engine";
import { QuestionErrorCode } from "@/types/question-engine";
import { prismaQuestionStore } from "@/lib/repositories/default-stores";
import { createServiceError, success, failure } from "./utils/question.utils";

const MAX_HINT_LEVELS = 3;

export function createHintEngine(
  store: IQuestionStore = prismaQuestionStore
): IHintEngine {
  return {
    async getHint(request) {
      const result = await store.findById(request.questionId);
      if (!result.success) return result as QuestionServiceResult<HintResponse>;
      if (!result.data) {
        return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${request.questionId} not found`));
      }

      const question = result.data;
      const level = Math.min(Math.max(request.hintLevel, 1), MAX_HINT_LEVELS);

      const hints = [
        question.memoryHint ?? question.keywordSet.memoryTrigger,
        question.keywordSet.quickRecall,
        question.keywordSet.examTip ?? question.keywordSet.conceptLink ?? "Review related concepts.",
      ];

      return success({
        questionId: question.id,
        hintLevel: level,
        hint: hints[level - 1] ?? hints[0] ?? "No hint available.",
        memoryHint: question.memoryHint,
        remainingHints: Math.max(0, MAX_HINT_LEVELS - level),
      });
    },

    async getAvailableHintLevels(questionId) {
      const result = await store.findById(questionId);
      if (!result.success) return result as QuestionServiceResult<number>;
      if (!result.data) {
        return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`));
      }
      return success(MAX_HINT_LEVELS);
    },
  };
}

export const hintEngine = createHintEngine();
