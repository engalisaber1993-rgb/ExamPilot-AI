/**
 * Enterprise Question Engine — Mock Exam engine.
 */

import type {
  AnswerEvaluation,
  AnswerSubmission,
  EnterpriseQuestion,
  IMockExamEngine,
  IQuestionBankService,
  ISessionStore,
  LanguageConfig,
  MockExamBlueprint,
  MockExamSession,
  QuestionServiceResult,
  ScoreBreakdown,
} from "@/types/question-engine";
import { ExamSessionStatus, MockExamMode, ScoringStrategy } from "@/types/question-engine";
import { questionBankService } from "./question-bank.service";
import { questionService } from "./question.service";
import { practiceEngine } from "./practice.engine";
import { scoringEngine } from "./scoring.engine";
import { timerEngine } from "./timer.engine";
import {
  generateSessionId,
  prismaSessionStore,
  trackSessionAnswer,
} from "@/lib/repositories/question-engine/prisma-session.repository";
import { createServiceError, nowIso, success, failure } from "./utils/question.utils";

const blueprints = new Map<string, MockExamBlueprint>();
const evaluations = new Map<string, AnswerEvaluation[]>();

export function createMockExamEngine(
  bank: IQuestionBankService = questionBankService,
  sessions: ISessionStore = prismaSessionStore
): IMockExamEngine {
  return {
    async createBlueprint(blueprint) {
      blueprints.set(blueprint.id, blueprint);
      return success(blueprint);
    },

    async startExam(userId, blueprintId, language) {
      const blueprint = blueprints.get(blueprintId);
      if (!blueprint) {
        return failure(createServiceError("NOT_FOUND", `Blueprint ${blueprintId} not found`));
      }

      const questionIds = await assembleExamQuestions(blueprint, bank);
      if (questionIds.length === 0) {
        return failure(createServiceError("QUESTION_BANK_EMPTY", "No questions available for exam"));
      }

      const session: MockExamSession = {
        id: generateSessionId(),
        userId,
        blueprintId,
        blueprint,
        questionIds,
        currentIndex: 0,
        status: ExamSessionStatus.IN_PROGRESS,
        language,
        startedAt: nowIso(),
        resumeToken: generateSessionId(),
        timeRemainingSeconds: blueprint.durationMinutes ? blueprint.durationMinutes * 60 : undefined,
      };

      await sessions.saveMockExamSession(session);
      evaluations.set(session.id, []);

      if (blueprint.durationMinutes) {
        timerEngine.start(session.id, blueprint.durationMinutes * 60);
      }

      return success(session);
    },

    getSession: async (sessionId) => {
      const result = await sessions.getMockExamSession(sessionId);
      if (!result.success) return result;
      if (!result.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }
      return success(result.data);
    },

    async submitAnswer(submission) {
      const session = await sessions.getMockExamSession(submission.sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${submission.sessionId} not found`));
      }

      const questionId = session.data.questionIds[session.data.currentIndex];
      const questionResult = await bank.getById(questionId);
      if (!questionResult.success) return questionResult as QuestionServiceResult<AnswerEvaluation>;

      const evaluation = scoringEngine.evaluateAnswer(questionResult.data, submission.answer, {
        strategy: session.data.blueprint.scoringStrategy,
      });
      evaluations.get(submission.sessionId)?.push(evaluation);

      trackSessionAnswer(submission.sessionId, questionId, {
        answer: submission.answer,
        isCorrect: evaluation.isCorrect,
        timeSpentSeconds: submission.timeSpentSeconds,
        hintUsed: submission.hintUsed ?? false,
        flagged: submission.flagged ?? false,
      });

      return success(evaluation);
    },

    async nextQuestion(sessionId) {
      const session = await sessions.getMockExamSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }

      const nextIndex = session.data.currentIndex + 1;
      if (nextIndex >= session.data.questionIds.length) return success(null);

      await sessions.updateMockExamSession(sessionId, { currentIndex: nextIndex });
      return questionService.getForDisplay(
        session.data.questionIds[nextIndex],
        session.data.language
      );
    },

    async pauseExam(sessionId) {
      const session = await sessions.getMockExamSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }
      timerEngine.pause(sessionId);
      await sessions.updateMockExamSession(sessionId, {
        status: ExamSessionStatus.PAUSED,
        pausedAt: nowIso(),
      });
      return success({ ...session.data, status: ExamSessionStatus.PAUSED });
    },

    async resumeExam(sessionId, resumeToken) {
      const session = await sessions.getMockExamSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }
      if (session.data.resumeToken !== resumeToken) {
        return failure(createServiceError("PERMISSION_DENIED", "Invalid resume token"));
      }
      timerEngine.resume(sessionId);
      await sessions.updateMockExamSession(sessionId, { status: ExamSessionStatus.IN_PROGRESS });
      return success({ ...session.data, status: ExamSessionStatus.IN_PROGRESS });
    },

    async completeExam(sessionId) {
      const session = await sessions.getMockExamSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }

      const evals = evaluations.get(sessionId) ?? [];
      const breakdown = scoringEngine.calculateSessionScore(evals, {
        strategy: session.data.blueprint.scoringStrategy ?? ScoringStrategy.STANDARD,
        passingScorePercent: session.data.blueprint.passingScorePercent ?? 70,
      });

      await sessions.updateMockExamSession(sessionId, {
        status: ExamSessionStatus.COMPLETED,
        completedAt: nowIso(),
        score: breakdown.totalScore,
        maxScore: breakdown.maxScore,
        percentCorrect: breakdown.percentCorrect,
        passed: breakdown.passed,
      });

      return success(breakdown);
    },

    async retakeWrong(sessionId) {
      const session = await sessions.getMockExamSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }

      const evals = evaluations.get(sessionId) ?? [];
      const wrongIds = session.data.questionIds.filter((_, i) => evals[i] && !evals[i].isCorrect);

      return practiceEngine.startSession({
        userId: session.data.userId,
        mode: MockExamMode.RETAKE_WRONG as unknown as import("@/types/question-engine").PracticeMode,
        language: session.data.language,
        context: session.data.blueprint.context,
        questionCount: wrongIds.length,
        timed: false,
      });
    },
  };
}

async function assembleExamQuestions(
  blueprint: MockExamBlueprint,
  bank: IQuestionBankService
): Promise<string[]> {
  if (blueprint.mode === MockExamMode.RANDOM || blueprint.mode === MockExamMode.CUSTOM) {
    const result = await bank.search({
      certification: blueprint.context.certification,
      program: blueprint.context.program,
      course: blueprint.context.course,
      limit: blueprint.questionCount * 2,
    });
    if (!result.success) return [];
    return result.data.items.map((i) => i.id).slice(0, blueprint.questionCount);
  }

  const result = await bank.search({
    certification: blueprint.context.certification,
    official: blueprint.isOfficial ? true : undefined,
    limit: blueprint.questionCount,
  });
  if (!result.success) return [];
  return result.data.items.map((i) => i.id);
}

export const mockExamEngine = createMockExamEngine();
