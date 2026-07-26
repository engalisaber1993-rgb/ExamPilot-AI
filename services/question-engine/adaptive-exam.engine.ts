/**
 * Enterprise Question Engine — Adaptive Exam engine.
 * Supports CAT, weighted, mastery-based, and diagnostic strategies.
 */

import type {
  AdaptiveExamConfig,
  AdaptiveExamSession,
  AnswerEvaluation,
  AnswerSubmission,
  IAdaptiveExamEngine,
  IQuestionBankService,
  ISessionStore,
  QuestionServiceResult,
  ScoreBreakdown,
} from "@/types/question-engine";
import { AdaptiveStrategy, ExamSessionStatus, QuestionDifficulty } from "@/types/question-engine";
import type { QuestionDifficulty as QuestionDifficultyValue } from "@/types/question-engine";
import { questionBankService } from "./question-bank.service";
import { questionService } from "./question.service";
import { scoringEngine } from "./scoring.engine";
import {
  generateSessionId,
  prismaSessionStore,
  trackSessionAnswer,
} from "@/lib/repositories/question-engine/prisma-session.repository";
import { createServiceError, nowIso, success, failure } from "./utils/question.utils";

const DIFFICULTY_SCORE: Record<string, number> = {
  [QuestionDifficulty.VERY_EASY]: -2,
  [QuestionDifficulty.EASY]: -1,
  [QuestionDifficulty.MEDIUM]: 0,
  [QuestionDifficulty.HARD]: 1,
  [QuestionDifficulty.VERY_HARD]: 2,
  [QuestionDifficulty.EXPERT]: 3,
};

export function createAdaptiveExamEngine(
  bank: IQuestionBankService = questionBankService,
  sessions: ISessionStore = prismaSessionStore
): IAdaptiveExamEngine {
  return {
    async startExam(config) {
      const session: AdaptiveExamSession = {
        id: generateSessionId(),
        userId: config.userId,
        config,
        questionIds: [],
        administeredQuestions: [],
        currentAbilityEstimate: 0,
        standardError: 1,
        status: ExamSessionStatus.IN_PROGRESS,
        startedAt: nowIso(),
      };

      await sessions.saveAdaptiveSession(session);
      return success(session);
    },

    getSession: async (sessionId) => {
      const result = await sessions.getAdaptiveSession(sessionId);
      if (!result.success) return result;
      if (!result.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }
      return success(result.data);
    },

    async submitAnswer(submission) {
      const session = await sessions.getAdaptiveSession(submission.sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${submission.sessionId} not found`));
      }

      const questionId = session.data.questionIds[session.data.administeredQuestions.length] ??
        session.data.questionIds[session.data.administeredQuestions.length - 1];

      if (!questionId) {
        return failure(createServiceError("SESSION_COMPLETED", "No active question"));
      }

      const questionResult = await bank.getById(questionId);
      if (!questionResult.success) return questionResult as QuestionServiceResult<AnswerEvaluation>;

      const evaluation = scoringEngine.evaluateAnswer(questionResult.data, submission.answer);

      const abilityBefore = session.data.currentAbilityEstimate;
      const abilityAfter = updateAbility(
        abilityBefore,
        questionResult.data.difficulty,
        evaluation.isCorrect,
        session.data.config.strategy
      );

      const record = {
        questionId,
        difficulty: questionResult.data.difficulty,
        isCorrect: evaluation.isCorrect,
        abilityBefore,
        abilityAfter,
        administeredAt: nowIso(),
      };

      trackSessionAnswer(submission.sessionId, questionId, {
        answer: submission.answer,
        isCorrect: evaluation.isCorrect,
        timeSpentSeconds: submission.timeSpentSeconds,
        hintUsed: submission.hintUsed ?? false,
        flagged: submission.flagged ?? false,
      });

      const administered = [...session.data.administeredQuestions, record];
      const standardError = computeStandardError(administered.length);

      await sessions.updateAdaptiveSession(submission.sessionId, {
        administeredQuestions: administered,
        currentAbilityEstimate: abilityAfter,
        standardError,
        questionIds: session.data.questionIds.includes(questionId)
          ? session.data.questionIds
          : [...session.data.questionIds, questionId],
      });

      return success(evaluation);
    },

    async getNextQuestion(sessionId) {
      const session = await sessions.getAdaptiveSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }

      const { config, administeredQuestions, currentAbilityEstimate, standardError } = session.data;
      const criteria = config.terminationCriteria;

      if (administeredQuestions.length >= (criteria?.maxQuestions ?? config.targetQuestionCount)) {
        return success(null);
      }
      if (
        administeredQuestions.length >= (criteria?.minQuestions ?? 5) &&
        criteria?.standardErrorThreshold !== undefined &&
        standardError <= criteria.standardErrorThreshold
      ) {
        return success(null);
      }

      const targetDifficulty = abilityToDifficulty(currentAbilityEstimate);
      const result = await bank.search({
        certification: config.context.certification,
        program: config.context.program,
        difficulty: targetDifficulty,
        limit: 10,
      });

      if (!result.success || result.data.items.length === 0) return success(null);

      const used = new Set(administeredQuestions.map((q) => q.questionId));
      const candidate = result.data.items.find((i) => !used.has(i.id));
      if (!candidate) return success(null);

      await sessions.updateAdaptiveSession(sessionId, {
        questionIds: [...session.data.questionIds, candidate.id],
      });

      return questionService.getForDisplay(candidate.id, config.language);
    },

    async completeExam(sessionId) {
      const session = await sessions.getAdaptiveSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }

      const evals = session.data.administeredQuestions.map((r) => ({
        questionId: r.questionId,
        isCorrect: r.isCorrect,
        pointsEarned: r.isCorrect ? 1 : 0,
        maxPoints: 1,
      }));

      const breakdown = scoringEngine.calculateSessionScore(evals, {
        strategy: "standard",
        passingScorePercent: 70,
      });

      await sessions.updateAdaptiveSession(sessionId, {
        status: ExamSessionStatus.COMPLETED,
        completedAt: nowIso(),
      });

      return success(breakdown);
    },

    async getAbilityEstimate(sessionId) {
      const session = await sessions.getAdaptiveSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }
      return success(session.data.currentAbilityEstimate);
    },
  };
}

function updateAbility(
  current: number,
  difficulty: string,
  correct: boolean,
  strategy: AdaptiveStrategy
): number {
  const itemDifficulty = DIFFICULTY_SCORE[difficulty] ?? 0;
  const step = strategy === AdaptiveStrategy.CAT ? 0.5 : 0.3;
  return correct ? current + step * (1 - itemDifficulty * 0.1) : current - step * (1 + itemDifficulty * 0.1);
}

function computeStandardError(administeredCount: number): number {
  return administeredCount > 0 ? 1 / Math.sqrt(administeredCount) : 1;
}

function abilityToDifficulty(ability: number): QuestionDifficultyValue {
  if (ability >= 2) return QuestionDifficulty.EXPERT;
  if (ability >= 1) return QuestionDifficulty.HARD;
  if (ability >= 0) return QuestionDifficulty.MEDIUM;
  if (ability >= -1) return QuestionDifficulty.EASY;
  return QuestionDifficulty.VERY_EASY;
}

export const adaptiveExamEngine = createAdaptiveExamEngine();
