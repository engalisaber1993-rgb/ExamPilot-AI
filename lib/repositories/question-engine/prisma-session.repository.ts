/**
 * Question Engine — Prisma-backed session and interaction store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import type {
  AdaptiveExamSession,
  ISessionStore,
  IUserInteractionStore,
  MistakeEntry,
  MockExamSession,
  PracticeSession,
  QuestionAttemptRecord,
  QuestionBookmark,
  QuestionServiceResult,
  UserAnalytics,
} from "@/types/question-engine";
import { QuestionErrorCode } from "@/types/question-engine";
import {
  createServiceError,
  generateSessionId,
  success,
  failure,
} from "@/services/question-engine/utils/question.utils";

import { createPrismaEntityCollection } from "../base/entity-collection";

const practiceSessions = createPrismaEntityCollection<PracticeSession>(
  PlatformModule.QUESTION_ENGINE,
  "practice_session",
  (session) => ({ ownerId: session.userId, status: session.status })
);

const mockExamSessions = createPrismaEntityCollection<MockExamSession>(
  PlatformModule.QUESTION_ENGINE,
  "mock_exam_session",
  (session) => ({ ownerId: session.userId, status: session.status })
);

const adaptiveSessions = createPrismaEntityCollection<AdaptiveExamSession>(
  PlatformModule.QUESTION_ENGINE,
  "adaptive_exam_session",
  (session) => ({ ownerId: session.userId, status: session.status })
);

const bookmarks = createPrismaEntityCollection<QuestionBookmark>(
  PlatformModule.QUESTION_ENGINE,
  "bookmark",
  (bookmark) => ({ ownerId: bookmark.userId, parentId: bookmark.questionId })
);

const mistakes = createPrismaEntityCollection<MistakeEntry>(
  PlatformModule.QUESTION_ENGINE,
  "mistake",
  (mistake) => ({ ownerId: mistake.userId, parentId: mistake.questionId })
);

const attempts = createPrismaEntityCollection<QuestionAttemptRecord>(
  PlatformModule.QUESTION_ENGINE,
  "attempt",
  (attempt) => ({ ownerId: attempt.userId, parentId: attempt.questionId })
);

const analyticsRecords = createPrismaEntityCollection<
  UserAnalytics & { id: string }
>(
  PlatformModule.QUESTION_ENGINE,
  "user_analytics",
  (analytics) => ({
    ownerId: analytics.userId,
    lookupKey: analytics.certificationId
      ? `${analytics.userId}:${analytics.certificationId}`
      : analytics.userId,
  })
);

export const prismaSessionStore: ISessionStore = {
  async savePracticeSession(session: PracticeSession): Promise<QuestionServiceResult<void>> {
    await practiceSessions.save(session);
    return success(undefined);
  },

  async getPracticeSession(sessionId: string): Promise<QuestionServiceResult<PracticeSession | null>> {
    return success(await practiceSessions.findById(sessionId));
  },

  async updatePracticeSession(
    sessionId: string,
    patch: Partial<PracticeSession>
  ): Promise<QuestionServiceResult<void>> {
    const existing = await practiceSessions.findById(sessionId);
    if (!existing) {
      return failure(
        createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Session ${sessionId} not found`)
      );
    }
    await practiceSessions.save({ ...existing, ...patch });
    return success(undefined);
  },

  async saveMockExamSession(session: MockExamSession): Promise<QuestionServiceResult<void>> {
    await mockExamSessions.save(session);
    return success(undefined);
  },

  async getMockExamSession(sessionId: string): Promise<QuestionServiceResult<MockExamSession | null>> {
    return success(await mockExamSessions.findById(sessionId));
  },

  async updateMockExamSession(
    sessionId: string,
    patch: Partial<MockExamSession>
  ): Promise<QuestionServiceResult<void>> {
    const existing = await mockExamSessions.findById(sessionId);
    if (!existing) {
      return failure(
        createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Session ${sessionId} not found`)
      );
    }
    await mockExamSessions.save({ ...existing, ...patch });
    return success(undefined);
  },

  async saveAdaptiveSession(session: AdaptiveExamSession): Promise<QuestionServiceResult<void>> {
    await adaptiveSessions.save(session);
    return success(undefined);
  },

  async getAdaptiveSession(
    sessionId: string
  ): Promise<QuestionServiceResult<AdaptiveExamSession | null>> {
    return success(await adaptiveSessions.findById(sessionId));
  },

  async updateAdaptiveSession(
    sessionId: string,
    patch: Partial<AdaptiveExamSession>
  ): Promise<QuestionServiceResult<void>> {
    const existing = await adaptiveSessions.findById(sessionId);
    if (!existing) {
      return failure(
        createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Session ${sessionId} not found`)
      );
    }
    await adaptiveSessions.save({ ...existing, ...patch });
    return success(undefined);
  },

  async listUserSessions(userId: string, type?: "practice" | "mock_exam" | "adaptive_exam") {
    const results: (PracticeSession | MockExamSession | AdaptiveExamSession)[] = [];

    if (!type || type === "practice") {
      results.push(...(await practiceSessions.filter((s) => s.userId === userId)));
    }
    if (!type || type === "mock_exam") {
      results.push(...(await mockExamSessions.filter((s) => s.userId === userId)));
    }
    if (!type || type === "adaptive_exam") {
      results.push(...(await adaptiveSessions.filter((s) => s.userId === userId)));
    }

    return success(results);
  },
};

export const prismaUserInteractionStore: IUserInteractionStore = {
  async saveBookmark(bookmark: QuestionBookmark): Promise<QuestionServiceResult<void>> {
    await bookmarks.save({ ...bookmark, id: `${bookmark.userId}:${bookmark.questionId}` });
    return success(undefined);
  },

  async removeBookmark(userId: string, questionId: string): Promise<QuestionServiceResult<void>> {
    await bookmarks.delete(`${userId}:${questionId}`);
    return success(undefined);
  },

  async listBookmarks(userId: string): Promise<QuestionServiceResult<QuestionBookmark[]>> {
    const items = await bookmarks.filter((b) => b.userId === userId);
    return success(items);
  },

  async isBookmarked(userId: string, questionId: string): Promise<QuestionServiceResult<boolean>> {
    const bookmark = await bookmarks.findById(`${userId}:${questionId}`);
    return success(bookmark !== null);
  },

  async saveMistake(mistake: MistakeEntry): Promise<QuestionServiceResult<void>> {
    await mistakes.save({ ...mistake, id: `${mistake.userId}:${mistake.questionId}` });
    return success(undefined);
  },

  async listMistakes(
    userId: string,
    includeResolved = false
  ): Promise<QuestionServiceResult<MistakeEntry[]>> {
    const list = await mistakes.filter((m) => m.userId === userId);
    if (includeResolved) return success(list);
    return success(list.filter((m) => !m.resolved));
  },

  async resolveMistake(userId: string, questionId: string): Promise<QuestionServiceResult<void>> {
    const id = `${userId}:${questionId}`;
    const existing = await mistakes.findById(id);
    if (existing) {
      await mistakes.save({
        ...existing,
        resolved: true,
        resolvedAt: new Date().toISOString(),
      });
    }
    return success(undefined);
  },

  async saveAttempt(attempt: QuestionAttemptRecord): Promise<QuestionServiceResult<void>> {
    await attempts.save({
      ...attempt,
      id: `${attempt.userId}:${attempt.questionId}:${attempt.answeredAt}`,
    });
    return success(undefined);
  },

  async listAttempts(userId, filters) {
    let list = await attempts.filter((a) => a.userId === userId);
    if (filters?.topicId) list = list.filter((a) => a.topicId === filters.topicId);
    if (filters?.domainId) list = list.filter((a) => a.domainId === filters.domainId);
    if (filters?.fromDate) list = list.filter((a) => a.answeredAt >= filters.fromDate!);
    if (filters?.toDate) list = list.filter((a) => a.answeredAt <= filters.toDate!);
    return success(list);
  },

  async getAnalytics(
    userId: string,
    certificationId?: string
  ): Promise<QuestionServiceResult<UserAnalytics | null>> {
    const key = certificationId ? `${userId}:${certificationId}` : userId;
    const record = await analyticsRecords.findOne((a) => a.id === key);
    if (!record) return success(null);
    const { id: _id, ...analytics } = record;
    return success(analytics);
  },

  async saveAnalytics(analytics: UserAnalytics): Promise<QuestionServiceResult<void>> {
    const key = analytics.certificationId
      ? `${analytics.userId}:${analytics.certificationId}`
      : analytics.userId;
    await analyticsRecords.save({ ...analytics, id: key });
    return success(undefined);
  },
};

export { generateSessionId };

/** Session answer tracking for review engine. */
const sessionAnswers = new Map<
  string,
  Map<
    string,
    {
      answer: string | string[] | Record<string, string>;
      isCorrect: boolean;
      timeSpentSeconds: number;
      hintUsed: boolean;
      flagged: boolean;
    }
  >
>();

export function trackSessionAnswer(
  sessionId: string,
  questionId: string,
  data: {
    answer: string | string[] | Record<string, string>;
    isCorrect: boolean;
    timeSpentSeconds: number;
    hintUsed: boolean;
    flagged: boolean;
  }
): void {
  if (!sessionAnswers.has(sessionId)) {
    sessionAnswers.set(sessionId, new Map());
  }
  sessionAnswers.get(sessionId)!.set(questionId, data);
}

export function getSessionAnswers(sessionId: string) {
  return sessionAnswers.get(sessionId) ?? new Map();
}
