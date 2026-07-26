/**
 * Enterprise Question Engine — Practice engine.
 */

import type {
  AnswerEvaluation,
  AnswerSubmission,
  IPracticeEngine,
  IQuestionBankService,
  ISessionStore,
  PracticeSession,
  PracticeSessionConfig,
  QuestionDifficulty,
  QuestionServiceResult,
  ScoreBreakdown,
} from "@/types/question-engine";
import { ExamSessionStatus, PracticeMode } from "@/types/question-engine";
import { questionBankService } from "./question-bank.service";
import { questionService } from "./question.service";
import { analyticsEngine } from "./analytics.engine";
import { bookmarkEngine } from "./bookmark.engine";
import { mistakeBankEngine } from "./mistake-bank.engine";
import { scoringEngine } from "./scoring.engine";
import { timerEngine } from "./timer.engine";
import {
  generateSessionId,
  prismaSessionStore,
  trackSessionAnswer,
} from "@/lib/repositories/question-engine/prisma-session.repository";
import { createServiceError, nowIso, success, failure } from "./utils/question.utils";

export function createPracticeEngine(
  bank: IQuestionBankService = questionBankService,
  sessions: ISessionStore = prismaSessionStore
): IPracticeEngine {
  const evaluations = new Map<string, AnswerEvaluation[]>();

  return {
    async startSession(config) {
      const questionIds = await selectQuestions(config, bank);
      if (questionIds.length === 0) {
        return failure(createServiceError("QUESTION_BANK_EMPTY", "No questions match the practice criteria"));
      }

      const session: PracticeSession = {
        id: generateSessionId(),
        userId: config.userId,
        config,
        questionIds,
        currentIndex: 0,
        status: ExamSessionStatus.IN_PROGRESS,
        startedAt: nowIso(),
        correctCount: 0,
        answeredCount: 0,
      };

      await sessions.savePracticeSession(session);
      evaluations.set(session.id, []);

      if (config.timed && config.timeLimitSeconds) {
        timerEngine.start(session.id, config.timeLimitSeconds);
      }

      return success(session);
    },

    getSession: async (sessionId) => {
      const result = await sessions.getPracticeSession(sessionId);
      if (!result.success) return result;
      if (!result.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }
      return success(result.data);
    },

    async getCurrentQuestion(sessionId) {
      const session = await sessions.getPracticeSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }
      if (session.data.currentIndex >= session.data.questionIds.length) {
        return failure(createServiceError("SESSION_COMPLETED", "No more questions in session"));
      }

      const questionId = session.data.questionIds[session.data.currentIndex];
      return questionService.getForDisplay(questionId, session.data.config.language);
    },

    async submitAnswer(submission) {
      const session = await sessions.getPracticeSession(submission.sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${submission.sessionId} not found`));
      }

      const questionId = session.data.questionIds[session.data.currentIndex];
      const questionResult = await bank.getById(questionId);
      if (!questionResult.success) return questionResult as QuestionServiceResult<AnswerEvaluation>;

      const evaluation = scoringEngine.evaluateAnswer(questionResult.data, submission.answer);
      evaluations.get(submission.sessionId)?.push(evaluation);

      trackSessionAnswer(submission.sessionId, questionId, {
        answer: submission.answer,
        isCorrect: evaluation.isCorrect,
        timeSpentSeconds: submission.timeSpentSeconds,
        hintUsed: submission.hintUsed ?? false,
        flagged: submission.flagged ?? false,
      });

      if (!evaluation.isCorrect) {
        await mistakeBankEngine.recordMistake(session.data.userId, questionId, submission.answer);
      }

      await analyticsEngine.recordAttempt({
        id: generateSessionId(),
        userId: session.data.userId,
        questionId,
        sessionId: submission.sessionId,
        topicId: questionResult.data.context.topic,
        domainId: questionResult.data.context.domain,
        certificationId: questionResult.data.context.certification,
        correct: evaluation.isCorrect,
        timeSpentSeconds: submission.timeSpentSeconds,
        difficulty: questionResult.data.difficulty,
        answeredAt: nowIso(),
      });

      await sessions.updatePracticeSession(submission.sessionId, {
        answeredCount: session.data.answeredCount + 1,
        correctCount: session.data.correctCount + (evaluation.isCorrect ? 1 : 0),
      });

      return success(evaluation);
    },

    async nextQuestion(sessionId) {
      const session = await sessions.getPracticeSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }

      const nextIndex = session.data.currentIndex + 1;
      if (nextIndex >= session.data.questionIds.length) {
        return success(null);
      }

      await sessions.updatePracticeSession(sessionId, { currentIndex: nextIndex });
      const questionId = session.data.questionIds[nextIndex];
      return questionService.getForDisplay(questionId, session.data.config.language);
    },

    async pauseSession(sessionId) {
      await sessions.updatePracticeSession(sessionId, {
        status: ExamSessionStatus.PAUSED,
        pausedAt: nowIso(),
      });
      timerEngine.pause(sessionId);
      return success(undefined);
    },

    async resumeSession(sessionId) {
      const session = await sessions.getPracticeSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }
      await sessions.updatePracticeSession(sessionId, { status: ExamSessionStatus.IN_PROGRESS, pausedAt: undefined });
      timerEngine.resume(sessionId);
      return success({ ...session.data, status: ExamSessionStatus.IN_PROGRESS });
    },

    async completeSession(sessionId) {
      const session = await sessions.getPracticeSession(sessionId);
      if (!session.success || !session.data) {
        return failure(createServiceError("SESSION_NOT_FOUND", `Session ${sessionId} not found`));
      }

      const evals = evaluations.get(sessionId) ?? [];
      const breakdown = scoringEngine.calculateSessionScore(evals, {
        strategy: "standard",
        passingScorePercent: 70,
      });

      await sessions.updatePracticeSession(sessionId, {
        status: ExamSessionStatus.COMPLETED,
        completedAt: nowIso(),
        score: breakdown.totalScore,
        maxScore: breakdown.maxScore,
      });

      return success(breakdown);
    },

    async abandonSession(sessionId) {
      await sessions.updatePracticeSession(sessionId, {
        status: ExamSessionStatus.ABANDONED,
        completedAt: nowIso(),
      });
      return success(undefined);
    },
  };
}

async function selectQuestions(
  config: PracticeSessionConfig,
  bank: IQuestionBankService
): Promise<string[]> {
  if (config.mode === PracticeMode.BOOKMARKED) {
    const bookmarks = await bookmarkEngine.getBookmarkedQuestionIds(config.userId);
    return bookmarks.success ? bookmarks.data.slice(0, config.questionCount) : [];
  }

  if (config.mode === PracticeMode.MISTAKE_BANK) {
    const mistakes = await mistakeBankEngine.getMistakeQuestionIds(config.userId);
    return mistakes.success ? mistakes.data.slice(0, config.questionCount) : [];
  }

  if (config.mode === PracticeMode.RECENTLY_INCORRECT) {
    const recent = await mistakeBankEngine.getRecentlyIncorrect(config.userId, config.questionCount);
    return recent.success ? recent.data : [];
  }

  const query = {
    certification: config.context?.certification,
    program: config.context?.program,
    course: config.context?.course,
    topic: config.topicIds?.[0],
    difficulty: config.difficulty as QuestionDifficulty[] | undefined,
    limit: config.questionCount * 3,
  };

  const result = await bank.search(query);
  if (!result.success) return [];

  let ids = result.data.items.map((i) => i.id);

  if (config.mode === PracticeMode.RANDOM || config.mode === PracticeMode.BY_TOPIC || config.mode === PracticeMode.BY_DIFFICULTY) {
    ids = shuffle(ids, config.randomSeed);
  }

  return ids.slice(0, config.questionCount);
}

function shuffle(items: string[], seed?: string): string[] {
  const arr = [...items];
  let s = seed ? hashSeed(seed) : Date.now();
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function hashSeed(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  return h;
}

export const practiceEngine = createPracticeEngine();
