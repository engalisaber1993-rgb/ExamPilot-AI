/**
 * Community platform — question engine adapter.
 */

import type { ICommunityQuestionEngineAdapter } from "@/types/community-platform";
import type { IQuestionEngine } from "@/types/question-engine";

import { success, validationFailed } from "../utils/community.utils";

export function createCommunityQuestionEngineAdapter(
  questionEngine?: IQuestionEngine
): ICommunityQuestionEngineAdapter {
  void questionEngine;

  return {
    async resolveQuestionRef(questionId) {
      return success({ resourceId: questionId, resourceType: "question" });
    },
    async validateQuestionShare(_userId, questionId) {
      if (!questionId) return validationFailed("Question ID required");
      return success(undefined as void);
    },
  };
}
