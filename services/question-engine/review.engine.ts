/**
 * Enterprise Question Engine — Review engine.
 */

import type {
  ExamReview,
  IReviewEngine,
  ISessionStore,
  IQuestionStore,
  QuestionServiceResult,
} from "@/types/question-engine";
import { prismaQuestionStore } from "@/lib/repositories/default-stores";
import { getSessionAnswers, prismaSessionStore } from "@/lib/repositories/question-engine/prisma-session.repository";
import { createServiceError, success, failure } from "./utils/question.utils";

export function createReviewEngine(
  sessions: ISessionStore = prismaSessionStore,
  store: IQuestionStore = prismaQuestionStore
): IReviewEngine {
  return {
    async buildReview(sessionId, sessionType) {
      let questionIds: string[] = [];

      if (sessionType === "practice") {
        const session = await sessions.getPracticeSession(sessionId);
        if (!session.success || !session.data) {
          return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
        }
        questionIds = session.data.questionIds;
      } else if (sessionType === "mock_exam") {
        const session = await sessions.getMockExamSession(sessionId);
        if (!session.success || !session.data) {
          return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
        }
        questionIds = session.data.questionIds;
      } else {
        const session = await sessions.getAdaptiveSession(sessionId);
        if (!session.success || !session.data) {
          return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
        }
        questionIds = session.data.questionIds;
      }

      const answers = getSessionAnswers(sessionId);
      const questionReviews = [];

      for (let index = 0; index < questionIds.length; index++) {
        const questionId = questionIds[index];
        const qResult = await store.findById(questionId);
        if (!qResult.success || !qResult.data) continue;

        const answer = answers.get(questionId);
        questionReviews.push({
          questionId,
          index,
          submittedAnswer: answer?.answer,
          correctAnswer: qResult.data.correctAnswer,
          isCorrect: answer?.isCorrect ?? false,
          timeSpentSeconds: answer?.timeSpentSeconds ?? 0,
          hintUsed: answer?.hintUsed ?? false,
          flagged: answer?.flagged ?? false,
        });
      }

      const correctCount = questionReviews.filter((r) => r.isCorrect).length;
      const incorrectCount = questionReviews.filter((r) => r.submittedAnswer !== undefined && !r.isCorrect).length;
      const skippedCount = questionReviews.filter((r) => r.submittedAnswer === undefined).length;
      const flaggedCount = questionReviews.filter((r) => r.flagged).length;
      const timeSpentSeconds = questionReviews.reduce((sum, r) => sum + r.timeSpentSeconds, 0);

      return success({
        sessionId,
        sessionType,
        totalQuestions: questionIds.length,
        correctCount,
        incorrectCount,
        skippedCount,
        flaggedCount,
        timeSpentSeconds,
        questionReviews,
      } satisfies ExamReview);
    },
  };
}

export const reviewEngine = createReviewEngine();
