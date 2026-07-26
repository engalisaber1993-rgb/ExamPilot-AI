/**
 * Enterprise Question Engine — Mistake Bank engine.
 */

import type {
  IMistakeBankEngine,
  IUserInteractionStore,
  MistakeEntry,
  QuestionServiceResult,
} from "@/types/question-engine";
import { prismaUserInteractionStore } from "@/lib/repositories/default-stores";
import { generateQuestionId, nowIso, success } from "./utils/question.utils";

export function createMistakeBankEngine(
  store: IUserInteractionStore = prismaUserInteractionStore
): IMistakeBankEngine {
  return {
    async recordMistake(userId, questionId, submittedAnswer) {
      const existing = await store.listMistakes(userId, true);
      const prior = existing.success
        ? existing.data.find((m) => m.questionId === questionId)
        : undefined;

      const entry: MistakeEntry = {
        id: prior?.id ?? generateQuestionId(),
        userId,
        questionId,
        incorrectCount: (prior?.incorrectCount ?? 0) + 1,
        lastIncorrectAt: nowIso(),
        lastSubmittedAnswer: submittedAnswer,
        resolved: false,
      };

      await store.saveMistake(entry);
      return success(entry);
    },

    list: (userId, includeResolved) => store.listMistakes(userId, includeResolved),

    resolve: (userId, questionId) => store.resolveMistake(userId, questionId),

    async getMistakeQuestionIds(userId) {
      const result = await store.listMistakes(userId, false);
      if (!result.success) return result as QuestionServiceResult<string[]>;
      return success(result.data.map((m) => m.questionId));
    },

    async getRecentlyIncorrect(userId, limit = 20) {
      const result = await store.listMistakes(userId, false);
      if (!result.success) return result as QuestionServiceResult<string[]>;
      const sorted = [...result.data].sort((a, b) =>
        b.lastIncorrectAt.localeCompare(a.lastIncorrectAt)
      );
      return success(sorted.slice(0, limit).map((m) => m.questionId));
    },
  };
}

export const mistakeBankEngine = createMistakeBankEngine();
