/**
 * Enterprise AI Tutor Platform — Question Engine adapter.
 * Consumes Question Engine without modifying it.
 */

import type { IQuestionEngineTutorAdapter } from "@/types/ai-tutor";
import { questionEngine } from "@/services/question-engine";
import { prismaUserInteractionStore } from "@/lib/repositories/default-stores";
import { createServiceError, success } from "../utils/tutor.utils";
import { TutorErrorCode } from "@/types/ai-tutor";

export function createQuestionEngineTutorAdapter(): IQuestionEngineTutorAdapter {
  return {
    getEngine() {
      return questionEngine;
    },

    async getQuestion(questionId) {
      const result = await questionEngine.questionBank.getById(questionId);
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.QUESTION_NOT_FOUND,
            result.error.message,
            { questionId }
          ),
        };
      }
      return success(result.data);
    },

    async getQuestions(questionIds) {
      const result = await questionEngine.questionBank.getByIds(questionIds);
      if (!result.success) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.QUESTION_NOT_FOUND,
            result.error.message,
            { questionIds }
          ),
        };
      }
      return success(result.data);
    },

    async getRelatedQuestions(questionId, limit = 5) {
      const questionResult = await this.getQuestion(questionId);
      if (!questionResult.success) return questionResult;

      const question = questionResult.data;
      const relatedIds = question.relatedQuestionIds.slice(0, limit);

      if (relatedIds.length === 0) {
        const searchResult = await questionEngine.questionBank.search({
          topic: question.context.topic,
          domain: question.context.domain,
          certification: question.context.certification,
          limit,
        });
        if (!searchResult.success) return success([]);
        const ids = searchResult.data.items
          .map((item) => item.id)
          .filter((id) => id !== questionId)
          .slice(0, limit);
        if (ids.length === 0) return success([]);
        return this.getQuestions(ids);
      }

      return this.getQuestions(relatedIds);
    },

    async getRecentAttempts(userId, certificationId, limit = 50) {
      const result = await prismaUserInteractionStore.listAttempts(userId);
      if (!result.success) return success([]);

      const filtered = result.data
        .filter((a) => !certificationId || a.certificationId === certificationId)
        .sort(
          (a, b) =>
            new Date(b.answeredAt).getTime() - new Date(a.answeredAt).getTime()
        )
        .slice(0, limit);

      return success(filtered);
    },
  };
}

export const questionEngineTutorAdapter = createQuestionEngineTutorAdapter();
