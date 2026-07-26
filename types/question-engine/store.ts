/**
 * Enterprise Question Engine — persistence store interfaces.
 * Implementations may use in-memory, Prisma, or external search indices.
 */

import type { QuestionAttemptRecord, UserAnalytics } from "./analytics";
import type { EnterpriseQuestion, QuestionBankQuery, QuestionBankResult, QuestionVersion } from "./question";
import type { QuestionServiceResult } from "./result";
import type {
  AdaptiveExamSession,
  MistakeEntry,
  MockExamSession,
  PracticeSession,
  QuestionBookmark,
} from "./session";

/** Primary question bank persistence contract. */
export interface IQuestionStore {
  save(question: EnterpriseQuestion): Promise<QuestionServiceResult<EnterpriseQuestion>>;
  update(
    questionId: string,
    patch: Partial<EnterpriseQuestion>
  ): Promise<QuestionServiceResult<EnterpriseQuestion>>;
  findById(questionId: string): Promise<QuestionServiceResult<EnterpriseQuestion | null>>;
  findByIds(questionIds: string[]): Promise<QuestionServiceResult<EnterpriseQuestion[]>>;
  search(query: QuestionBankQuery): Promise<QuestionServiceResult<QuestionBankResult>>;
  delete(questionId: string): Promise<QuestionServiceResult<void>>;
  saveVersion(version: QuestionVersion): Promise<QuestionServiceResult<void>>;
  getVersions(questionId: string): Promise<QuestionServiceResult<QuestionVersion[]>>;
  count(query?: QuestionBankQuery): Promise<QuestionServiceResult<number>>;
}

/** Session persistence contract. */
export interface ISessionStore {
  savePracticeSession(session: PracticeSession): Promise<QuestionServiceResult<void>>;
  getPracticeSession(sessionId: string): Promise<QuestionServiceResult<PracticeSession | null>>;
  updatePracticeSession(
    sessionId: string,
    patch: Partial<PracticeSession>
  ): Promise<QuestionServiceResult<void>>;
  saveMockExamSession(session: MockExamSession): Promise<QuestionServiceResult<void>>;
  getMockExamSession(sessionId: string): Promise<QuestionServiceResult<MockExamSession | null>>;
  updateMockExamSession(
    sessionId: string,
    patch: Partial<MockExamSession>
  ): Promise<QuestionServiceResult<void>>;
  saveAdaptiveSession(session: AdaptiveExamSession): Promise<QuestionServiceResult<void>>;
  getAdaptiveSession(sessionId: string): Promise<QuestionServiceResult<AdaptiveExamSession | null>>;
  updateAdaptiveSession(
    sessionId: string,
    patch: Partial<AdaptiveExamSession>
  ): Promise<QuestionServiceResult<void>>;
  listUserSessions(
    userId: string,
    type?: "practice" | "mock_exam" | "adaptive_exam"
  ): Promise<QuestionServiceResult<(PracticeSession | MockExamSession | AdaptiveExamSession)[]>>;
}

/** User interaction persistence (bookmarks, mistakes, attempts). */
export interface IUserInteractionStore {
  saveBookmark(bookmark: QuestionBookmark): Promise<QuestionServiceResult<void>>;
  removeBookmark(userId: string, questionId: string): Promise<QuestionServiceResult<void>>;
  listBookmarks(userId: string): Promise<QuestionServiceResult<QuestionBookmark[]>>;
  isBookmarked(userId: string, questionId: string): Promise<QuestionServiceResult<boolean>>;
  saveMistake(mistake: MistakeEntry): Promise<QuestionServiceResult<void>>;
  listMistakes(userId: string, includeResolved?: boolean): Promise<QuestionServiceResult<MistakeEntry[]>>;
  resolveMistake(userId: string, questionId: string): Promise<QuestionServiceResult<void>>;
  saveAttempt(attempt: QuestionAttemptRecord): Promise<QuestionServiceResult<void>>;
  listAttempts(
    userId: string,
    filters?: { topicId?: string; domainId?: string; fromDate?: string; toDate?: string }
  ): Promise<QuestionServiceResult<QuestionAttemptRecord[]>>;
  getAnalytics(userId: string, certificationId?: string): Promise<QuestionServiceResult<UserAnalytics | null>>;
  saveAnalytics(analytics: UserAnalytics): Promise<QuestionServiceResult<void>>;
}
