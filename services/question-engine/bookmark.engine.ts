/**
 * Enterprise Question Engine — Bookmark engine.
 */

import type {
  IBookmarkEngine,
  IUserInteractionStore,
  QuestionBookmark,
  QuestionServiceResult,
} from "@/types/question-engine";
import { prismaUserInteractionStore } from "@/lib/repositories/default-stores";
import { generateQuestionId, nowIso, success } from "./utils/question.utils";

export function createBookmarkEngine(
  store: IUserInteractionStore = prismaUserInteractionStore
): IBookmarkEngine {
  return {
    async add(userId, questionId, note) {
      const bookmark: QuestionBookmark = {
        id: generateQuestionId(),
        userId,
        questionId,
        note,
        createdAt: nowIso(),
      };
      await store.saveBookmark(bookmark);
      return success(bookmark);
    },

    remove: (userId, questionId) => store.removeBookmark(userId, questionId),

    list: (userId) => store.listBookmarks(userId),

    isBookmarked: (userId, questionId) => store.isBookmarked(userId, questionId),

    async getBookmarkedQuestionIds(userId) {
      const result = await store.listBookmarks(userId);
      if (!result.success) return result as QuestionServiceResult<string[]>;
      return success(result.data.map((b) => b.questionId));
    },
  };
}

export const bookmarkEngine = createBookmarkEngine();
