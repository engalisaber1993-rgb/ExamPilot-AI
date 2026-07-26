/**
 * Enterprise Question Engine — in-memory session and user interaction store.
 */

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
import { createServiceError, generateSessionId, success, failure } from "../utils/question.utils";

const practiceSessions = new Map<string, PracticeSession>();
const mockExamSessions = new Map<string, MockExamSession>();
const adaptiveSessions = new Map<string, AdaptiveExamSession>();
const bookmarks = new Map<string, QuestionBookmark[]>();
const mistakes = new Map<string, MistakeEntry[]>();
const attempts = new Map<string, QuestionAttemptRecord[]>();
const analyticsStore = new Map<string, UserAnalytics>();

function bookmarkKey(userId: string): string {
  return userId;
}

export const inMemorySessionStore: ISessionStore = {
  async savePracticeSession(session: PracticeSession): Promise<QuestionServiceResult<void>> {
    practiceSessions.set(session.id, session);
    return success(undefined);
  },

  async getPracticeSession(sessionId: string): Promise<QuestionServiceResult<PracticeSession | null>> {
    return success(practiceSessions.get(sessionId) ?? null);
  },

  async updatePracticeSession(
    sessionId: string,
    patch: Partial<PracticeSession>
  ): Promise<QuestionServiceResult<void>> {
    const existing = practiceSessions.get(sessionId);
    if (!existing) {
      return failure(createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Session ${sessionId} not found`));
    }
    practiceSessions.set(sessionId, { ...existing, ...patch });
    return success(undefined);
  },

  async saveMockExamSession(session: MockExamSession): Promise<QuestionServiceResult<void>> {
    mockExamSessions.set(session.id, session);
    return success(undefined);
  },

  async getMockExamSession(sessionId: string): Promise<QuestionServiceResult<MockExamSession | null>> {
    return success(mockExamSessions.get(sessionId) ?? null);
  },

  async updateMockExamSession(
    sessionId: string,
    patch: Partial<MockExamSession>
  ): Promise<QuestionServiceResult<void>> {
    const existing = mockExamSessions.get(sessionId);
    if (!existing) {
      return failure(createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Session ${sessionId} not found`));
    }
    mockExamSessions.set(sessionId, { ...existing, ...patch });
    return success(undefined);
  },

  async saveAdaptiveSession(session: AdaptiveExamSession): Promise<QuestionServiceResult<void>> {
    adaptiveSessions.set(session.id, session);
    return success(undefined);
  },

  async getAdaptiveSession(sessionId: string): Promise<QuestionServiceResult<AdaptiveExamSession | null>> {
    return success(adaptiveSessions.get(sessionId) ?? null);
  },

  async updateAdaptiveSession(
    sessionId: string,
    patch: Partial<AdaptiveExamSession>
  ): Promise<QuestionServiceResult<void>> {
    const existing = adaptiveSessions.get(sessionId);
    if (!existing) {
      return failure(createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Session ${sessionId} not found`));
    }
    adaptiveSessions.set(sessionId, { ...existing, ...patch });
    return success(undefined);
  },

  async listUserSessions(userId: string, type?: "practice" | "mock_exam" | "adaptive_exam") {
    const results: (PracticeSession | MockExamSession | AdaptiveExamSession)[] = [];

    if (!type || type === "practice") {
      results.push(...Array.from(practiceSessions.values()).filter((s) => s.userId === userId));
    }
    if (!type || type === "mock_exam") {
      results.push(...Array.from(mockExamSessions.values()).filter((s) => s.userId === userId));
    }
    if (!type || type === "adaptive_exam") {
      results.push(...Array.from(adaptiveSessions.values()).filter((s) => s.userId === userId));
    }

    return success(results);
  },
};

export const inMemoryUserInteractionStore: IUserInteractionStore = {
  async saveBookmark(bookmark: QuestionBookmark): Promise<QuestionServiceResult<void>> {
    const key = bookmarkKey(bookmark.userId);
    const list = bookmarks.get(key) ?? [];
    const idx = list.findIndex((b) => b.questionId === bookmark.questionId);
    if (idx >= 0) list[idx] = bookmark;
    else list.push(bookmark);
    bookmarks.set(key, list);
    return success(undefined);
  },

  async removeBookmark(userId: string, questionId: string): Promise<QuestionServiceResult<void>> {
    const key = bookmarkKey(userId);
    const list = (bookmarks.get(key) ?? []).filter((b) => b.questionId !== questionId);
    bookmarks.set(key, list);
    return success(undefined);
  },

  async listBookmarks(userId: string): Promise<QuestionServiceResult<QuestionBookmark[]>> {
    return success(bookmarks.get(bookmarkKey(userId)) ?? []);
  },

  async isBookmarked(userId: string, questionId: string): Promise<QuestionServiceResult<boolean>> {
    const list = bookmarks.get(bookmarkKey(userId)) ?? [];
    return success(list.some((b) => b.questionId === questionId));
  },

  async saveMistake(mistake: MistakeEntry): Promise<QuestionServiceResult<void>> {
    const key = bookmarkKey(mistake.userId);
    const list = mistakes.get(key) ?? [];
    const idx = list.findIndex((m) => m.questionId === mistake.questionId);
    if (idx >= 0) list[idx] = mistake;
    else list.push(mistake);
    mistakes.set(key, list);
    return success(undefined);
  },

  async listMistakes(userId: string, includeResolved = false): Promise<QuestionServiceResult<MistakeEntry[]>> {
    const list = mistakes.get(bookmarkKey(userId)) ?? [];
    if (includeResolved) return success(list);
    return success(list.filter((m) => !m.resolved));
  },

  async resolveMistake(userId: string, questionId: string): Promise<QuestionServiceResult<void>> {
    const key = bookmarkKey(userId);
    const list = mistakes.get(key) ?? [];
    const idx = list.findIndex((m) => m.questionId === questionId);
    if (idx >= 0) {
      list[idx] = { ...list[idx], resolved: true, resolvedAt: new Date().toISOString() };
      mistakes.set(key, list);
    }
    return success(undefined);
  },

  async saveAttempt(attempt: QuestionAttemptRecord): Promise<QuestionServiceResult<void>> {
    const key = bookmarkKey(attempt.userId);
    const list = attempts.get(key) ?? [];
    list.push(attempt);
    attempts.set(key, list);
    return success(undefined);
  },

  async listAttempts(userId, filters) {
    let list = attempts.get(bookmarkKey(userId)) ?? [];
    if (filters?.topicId) list = list.filter((a) => a.topicId === filters.topicId);
    if (filters?.domainId) list = list.filter((a) => a.domainId === filters.domainId);
    if (filters?.fromDate) list = list.filter((a) => a.answeredAt >= filters.fromDate!);
    if (filters?.toDate) list = list.filter((a) => a.answeredAt <= filters.toDate!);
    return success(list);
  },

  async getAnalytics(userId: string, certificationId?: string): Promise<QuestionServiceResult<UserAnalytics | null>> {
    const key = certificationId ? `${userId}:${certificationId}` : userId;
    return success(analyticsStore.get(key) ?? null);
  },

  async saveAnalytics(analytics: UserAnalytics): Promise<QuestionServiceResult<void>> {
    const key = analytics.certificationId
      ? `${analytics.userId}:${analytics.certificationId}`
      : analytics.userId;
    analyticsStore.set(key, analytics);
    return success(undefined);
  },
};

/** Session answer tracking for review engine. */
const sessionAnswers = new Map<string, Map<string, {
  answer: string | string[] | Record<string, string>;
  isCorrect: boolean;
  timeSpentSeconds: number;
  hintUsed: boolean;
  flagged: boolean;
}>>();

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

export { generateSessionId };
