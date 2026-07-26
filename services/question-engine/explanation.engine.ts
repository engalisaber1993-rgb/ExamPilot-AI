/**
 * Enterprise Question Engine — Explanation engine.
 */

import type {
  ExplanationRequest,
  ExplanationResponse,
  IExplanationEngine,
  IQuestionStore,
  QuestionExplanationSet,
  QuestionServiceResult,
} from "@/types/question-engine";
import { QuestionErrorCode } from "@/types/question-engine";
import { prismaQuestionStore } from "@/lib/repositories/default-stores";
import { questionService } from "./question.service";
import { createServiceError, normalizeAnswer, success, failure } from "./utils/question.utils";

export function createExplanationEngine(
  store: IQuestionStore = prismaQuestionStore
): IExplanationEngine {
  return {
    async getExplanation(request) {
      const result = await store.findById(request.questionId);
      if (!result.success) return result as QuestionServiceResult<ExplanationResponse>;
      if (!result.data) {
        return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${requestId(request)} not found`));
      }

      const question = result.data;
      const evaluation = questionService.validateAnswer(question, request.submittedAnswer);
      if (!evaluation.success) return evaluation as QuestionServiceResult<ExplanationResponse>;

      const isCorrect = evaluation.data.isCorrect;
      const explanationSet = question.explanationSet;

      let wrongAnswerAnalysis: string | undefined;
      if (!isCorrect && request.includeWrongAnalysis) {
        const submitted = normalizeAnswer(request.submittedAnswer);
        const match = explanationSet.wrongAnswerAnalyses.find(
          (a) => a.answerKey && normalizeAnswer(a.answerKey) === submitted
        );
        wrongAnswerAnalysis =
          match?.wrongAnswerAnalysis ??
          match?.explanation ??
          "Review the concept and compare your answer with the correct choice.";
      }

      return success({
        questionId: question.id,
        isCorrect,
        correctExplanation: explanationSet.correctExplanation || question.explanation || "",
        wrongAnswerAnalysis,
        conceptReview: explanationSet.conceptReview,
        memoryTrick: explanationSet.memoryTrick ?? question.memoryHint,
        relatedTopics: explanationSet.relatedTopicIds,
        relatedQuestions: explanationSet.relatedQuestionIds,
        referenceResources: explanationSet.referenceResources,
      });
    },

    async getFullExplanationSet(questionId) {
      const result = await store.findById(questionId);
      if (!result.success) return result as QuestionServiceResult<QuestionExplanationSet>;
      if (!result.data) {
        return failure(createServiceError(QuestionErrorCode.NOT_FOUND, `Question ${questionId} not found`));
      }
      return success(result.data.explanationSet);
    },
  };
}

function requestId(request: ExplanationRequest): string {
  return request.questionId;
}

export const explanationEngine = createExplanationEngine();
