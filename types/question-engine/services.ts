/**
 * Enterprise Question Engine — service interface contracts.
 * Implementations are injectable; no AI, OCR, or API logic in interfaces.
 */

import type {
  AnalyticsQuery,
  QuestionAttemptRecord,
  ReadinessAssessment,
  ReadinessInput,
  UserAnalytics,
} from "./analytics";
import type {
  ExplanationRequest,
  ExplanationResponse,
} from "./explanation";
import type {
  KeywordExtractionInput,
  KeywordExtractionOutput,
  KeywordSearchQuery,
  KeywordSearchResult,
} from "./keyword";
import type { LanguageConfig } from "./localization";
import type {
  DuplicateMatch,
  EnterpriseQuestion,
  QuestionBankQuery,
  QuestionBankResult,
  QuestionImportMapping,
  QuestionRef,
  QuestionVersion,
} from "./question";
import type { QuestionServiceResult } from "./result";
import type {
  AdaptiveExamConfig,
  AdaptiveExamSession,
  AnswerEvaluation,
  AnswerSubmission,
  DifficultyAssessment,
  DifficultyAssessmentInput,
  ExamReview,
  HintRequest,
  HintResponse,
  MistakeEntry,
  MockExamBlueprint,
  MockExamSession,
  PracticeSession,
  PracticeSessionConfig,
  QuestionBookmark,
  ScoreBreakdown,
  ScoringConfig,
  TimerState,
} from "./session";

/** Question Bank — CRUD, search, versioning, duplicate detection. */
export interface IQuestionBankService {
  create(question: EnterpriseQuestion): Promise<QuestionServiceResult<EnterpriseQuestion>>;
  update(
    questionId: string,
    patch: Partial<EnterpriseQuestion>
  ): Promise<QuestionServiceResult<EnterpriseQuestion>>;
  getById(questionId: string): Promise<QuestionServiceResult<EnterpriseQuestion>>;
  getByIds(questionIds: string[]): Promise<QuestionServiceResult<EnterpriseQuestion[]>>;
  search(query: QuestionBankQuery): Promise<QuestionServiceResult<QuestionBankResult>>;
  delete(questionId: string): Promise<QuestionServiceResult<void>>;
  createVersion(
    questionId: string,
    changeReason?: string,
    changedBy?: string
  ): Promise<QuestionServiceResult<QuestionVersion>>;
  getVersionHistory(questionId: string): Promise<QuestionServiceResult<QuestionVersion[]>>;
  detectDuplicates(questionId: string): Promise<QuestionServiceResult<DuplicateMatch[]>>;
  importQuestions(
    questions: EnterpriseQuestion[],
    mapping?: QuestionImportMapping
  ): Promise<QuestionServiceResult<{ imported: number; skipped: number; errors: string[] }>>;
  count(query?: QuestionBankQuery): Promise<QuestionServiceResult<number>>;
}

/** Question Service — presentation, localization, validation. */
export interface IQuestionService {
  getForDisplay(
    questionId: string,
    language: LanguageConfig
  ): Promise<QuestionServiceResult<EnterpriseQuestion>>;
  validateAnswer(
    question: EnterpriseQuestion,
    answer: string | string[] | Record<string, string>
  ): QuestionServiceResult<AnswerEvaluation>;
  localizeQuestion(
    question: EnterpriseQuestion,
    language: LanguageConfig
  ): EnterpriseQuestion;
  toRef(question: EnterpriseQuestion): QuestionRef;
}

/** Keyword Engine — enrichment and search. */
export interface IKeywordEngine {
  getKeywords(questionId: string): Promise<QuestionServiceResult<import("./keyword").QuestionKeywordSet>>;
  search(query: KeywordSearchQuery): Promise<QuestionServiceResult<KeywordSearchResult[]>>;
  enrich(input: KeywordExtractionInput): Promise<QuestionServiceResult<KeywordExtractionOutput>>;
  updateKeywords(
    questionId: string,
    keywordSet: import("./keyword").QuestionKeywordSet
  ): Promise<QuestionServiceResult<void>>;
}

/** Explanation Engine — answer explanations and learning reinforcement. */
export interface IExplanationEngine {
  getExplanation(request: ExplanationRequest): Promise<QuestionServiceResult<ExplanationResponse>>;
  getFullExplanationSet(
    questionId: string
  ): Promise<QuestionServiceResult<import("./explanation").QuestionExplanationSet>>;
}

/** Hint Engine — progressive hints during practice. */
export interface IHintEngine {
  getHint(request: HintRequest): Promise<QuestionServiceResult<HintResponse>>;
  getAvailableHintLevels(questionId: string): Promise<QuestionServiceResult<number>>;
}

/** Difficulty Engine — assess and calibrate question difficulty. */
export interface IDifficultyEngine {
  assess(input: DifficultyAssessmentInput): Promise<QuestionServiceResult<DifficultyAssessment>>;
  calibrate(questionId: string): Promise<QuestionServiceResult<DifficultyAssessment>>;
  recommendDifficulty(
    userId: string,
    topicId?: string
  ): Promise<QuestionServiceResult<string>>;
}

/** Scoring Engine — evaluate session and question scores. */
export interface IScoringEngine {
  evaluateAnswer(
    question: EnterpriseQuestion,
    answer: string | string[] | Record<string, string>,
    config?: ScoringConfig
  ): AnswerEvaluation;
  calculateSessionScore(
    evaluations: AnswerEvaluation[],
    config: ScoringConfig
  ): ScoreBreakdown;
  isPassing(score: ScoreBreakdown, passingPercent: number): boolean;
}

/** Timer Engine — timed session management. */
export interface ITimerEngine {
  start(sessionId: string, totalSeconds?: number): TimerState;
  tick(sessionId: string): QuestionServiceResult<TimerState>;
  pause(sessionId: string): QuestionServiceResult<TimerState>;
  resume(sessionId: string): QuestionServiceResult<TimerState>;
  getState(sessionId: string): QuestionServiceResult<TimerState>;
  isExpired(sessionId: string): boolean;
}

/** Bookmark Engine — user question bookmarks. */
export interface IBookmarkEngine {
  add(userId: string, questionId: string, note?: string): Promise<QuestionServiceResult<QuestionBookmark>>;
  remove(userId: string, questionId: string): Promise<QuestionServiceResult<void>>;
  list(userId: string): Promise<QuestionServiceResult<QuestionBookmark[]>>;
  isBookmarked(userId: string, questionId: string): Promise<QuestionServiceResult<boolean>>;
  getBookmarkedQuestionIds(userId: string): Promise<QuestionServiceResult<string[]>>;
}

/** Mistake Bank Engine — track and review incorrect answers. */
export interface IMistakeBankEngine {
  recordMistake(
    userId: string,
    questionId: string,
    submittedAnswer?: string | string[] | Record<string, string>
  ): Promise<QuestionServiceResult<MistakeEntry>>;
  list(userId: string, includeResolved?: boolean): Promise<QuestionServiceResult<MistakeEntry[]>>;
  resolve(userId: string, questionId: string): Promise<QuestionServiceResult<void>>;
  getMistakeQuestionIds(userId: string): Promise<QuestionServiceResult<string[]>>;
  getRecentlyIncorrect(userId: string, limit?: number): Promise<QuestionServiceResult<string[]>>;
}

/** Review Engine — post-session exam review. */
export interface IReviewEngine {
  buildReview(
    sessionId: string,
    sessionType: "practice" | "mock_exam" | "adaptive_exam"
  ): Promise<QuestionServiceResult<ExamReview>>;
}

/** Practice Engine — topic, difficulty, weak area, and random practice. */
export interface IPracticeEngine {
  startSession(config: PracticeSessionConfig): Promise<QuestionServiceResult<PracticeSession>>;
  getSession(sessionId: string): Promise<QuestionServiceResult<PracticeSession>>;
  getCurrentQuestion(sessionId: string): Promise<QuestionServiceResult<EnterpriseQuestion>>;
  submitAnswer(submission: AnswerSubmission): Promise<QuestionServiceResult<AnswerEvaluation>>;
  nextQuestion(sessionId: string): Promise<QuestionServiceResult<EnterpriseQuestion | null>>;
  pauseSession(sessionId: string): Promise<QuestionServiceResult<void>>;
  resumeSession(sessionId: string): Promise<QuestionServiceResult<PracticeSession>>;
  completeSession(sessionId: string): Promise<QuestionServiceResult<ScoreBreakdown>>;
  abandonSession(sessionId: string): Promise<QuestionServiceResult<void>>;
}

/** Mock Exam Engine — official simulation, custom, random, timed exams. */
export interface IMockExamEngine {
  createBlueprint(blueprint: MockExamBlueprint): Promise<QuestionServiceResult<MockExamBlueprint>>;
  startExam(
    userId: string,
    blueprintId: string,
    language: LanguageConfig
  ): Promise<QuestionServiceResult<MockExamSession>>;
  getSession(sessionId: string): Promise<QuestionServiceResult<MockExamSession>>;
  submitAnswer(submission: AnswerSubmission): Promise<QuestionServiceResult<AnswerEvaluation>>;
  nextQuestion(sessionId: string): Promise<QuestionServiceResult<EnterpriseQuestion | null>>;
  pauseExam(sessionId: string): Promise<QuestionServiceResult<MockExamSession>>;
  resumeExam(sessionId: string, resumeToken: string): Promise<QuestionServiceResult<MockExamSession>>;
  completeExam(sessionId: string): Promise<QuestionServiceResult<ScoreBreakdown>>;
  retakeWrong(sessionId: string): Promise<QuestionServiceResult<PracticeSession>>;
}

/** Adaptive Exam Engine — CAT and mastery-based adaptive testing. */
export interface IAdaptiveExamEngine {
  startExam(config: AdaptiveExamConfig): Promise<QuestionServiceResult<AdaptiveExamSession>>;
  getSession(sessionId: string): Promise<QuestionServiceResult<AdaptiveExamSession>>;
  submitAnswer(submission: AnswerSubmission): Promise<QuestionServiceResult<AnswerEvaluation>>;
  getNextQuestion(sessionId: string): Promise<QuestionServiceResult<EnterpriseQuestion | null>>;
  completeExam(sessionId: string): Promise<QuestionServiceResult<ScoreBreakdown>>;
  getAbilityEstimate(sessionId: string): Promise<QuestionServiceResult<number>>;
}

/** Analytics Engine — accuracy, speed, trends, readiness. */
export interface IAnalyticsEngine {
  recordAttempt(attempt: QuestionAttemptRecord): Promise<QuestionServiceResult<void>>;
  getUserAnalytics(query: AnalyticsQuery): Promise<QuestionServiceResult<UserAnalytics>>;
  assessReadiness(input: ReadinessInput): Promise<QuestionServiceResult<ReadinessAssessment>>;
  getWeakTopics(userId: string, certificationId?: string): Promise<QuestionServiceResult<import("./analytics").TopicAnalytics[]>>;
  getStrongTopics(userId: string, certificationId?: string): Promise<QuestionServiceResult<import("./analytics").TopicAnalytics[]>>;
  getLearningTrend(
    userId: string,
    period: import("./enums").AnalyticsPeriod
  ): Promise<QuestionServiceResult<import("./analytics").LearningTrendPoint[]>>;
}

/** Top-level Question Engine facade. */
export interface IQuestionEngine {
  questionBank: IQuestionBankService;
  question: IQuestionService;
  keyword: IKeywordEngine;
  explanation: IExplanationEngine;
  hint: IHintEngine;
  difficulty: IDifficultyEngine;
  scoring: IScoringEngine;
  timer: ITimerEngine;
  bookmark: IBookmarkEngine;
  mistakeBank: IMistakeBankEngine;
  review: IReviewEngine;
  practice: IPracticeEngine;
  mockExam: IMockExamEngine;
  adaptiveExam: IAdaptiveExamEngine;
  analytics: IAnalyticsEngine;
}
