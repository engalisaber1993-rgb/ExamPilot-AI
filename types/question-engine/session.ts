/**
 * Enterprise Question Engine — practice, exam, and session types.
 */

import type {
  AdaptiveStrategy,
  ExamSessionStatus,
  MockExamMode,
  PracticeMode,
  ScoringStrategy,
} from "./enums";
import type { LanguageConfig } from "./localization";
import type { ProgramContext } from "./question";

/** Practice session configuration. */
export type PracticeSessionConfig = {
  userId: string;
  mode: PracticeMode;
  language: LanguageConfig;
  context?: Partial<ProgramContext>;
  topicIds?: string[];
  difficulty?: string[];
  questionCount: number;
  timed: boolean;
  timeLimitSeconds?: number;
  includeBookmarked?: boolean;
  includeMistakes?: boolean;
  includeRecentlyIncorrect?: boolean;
  randomSeed?: string;
};

/** Active practice session state. */
export type PracticeSession = {
  id: string;
  userId: string;
  config: PracticeSessionConfig;
  questionIds: string[];
  currentIndex: number;
  status: ExamSessionStatus;
  startedAt: string;
  completedAt?: string;
  pausedAt?: string;
  score?: number;
  maxScore?: number;
  correctCount: number;
  answeredCount: number;
};

/** User answer submission. */
export type AnswerSubmission = {
  sessionId: string;
  questionId: string;
  answer: string | string[] | Record<string, string>;
  timeSpentSeconds: number;
  hintUsed?: boolean;
  flagged?: boolean;
};

/** Answer evaluation result. */
export type AnswerEvaluation = {
  questionId: string;
  isCorrect: boolean;
  pointsEarned: number;
  maxPoints: number;
  partialCredit?: number;
  feedback?: string;
};

/** Mock exam blueprint. */
export type MockExamBlueprint = {
  id: string;
  title: string;
  description?: string;
  mode: MockExamMode;
  context: ProgramContext;
  questionCount: number;
  durationMinutes?: number;
  passingScorePercent?: number;
  scoringStrategy: ScoringStrategy;
  sections?: MockExamSection[];
  isOfficial: boolean;
  metadata?: Record<string, unknown>;
};

/** Section within a mock exam. */
export type MockExamSection = {
  id: string;
  title: string;
  questionCount: number;
  timeLimitMinutes?: number;
  topicIds?: string[];
  domainIds?: string[];
};

/** Mock exam session. */
export type MockExamSession = {
  id: string;
  userId: string;
  blueprintId: string;
  blueprint: MockExamBlueprint;
  questionIds: string[];
  currentIndex: number;
  status: ExamSessionStatus;
  language: LanguageConfig;
  startedAt: string;
  completedAt?: string;
  pausedAt?: string;
  resumeToken?: string;
  timeRemainingSeconds?: number;
  score?: number;
  maxScore?: number;
  percentCorrect?: number;
  passed?: boolean;
};

/** Adaptive exam configuration. */
export type AdaptiveExamConfig = {
  userId: string;
  strategy: AdaptiveStrategy;
  context: ProgramContext;
  targetQuestionCount: number;
  maxDurationMinutes?: number;
  initialDifficulty?: string;
  terminationCriteria?: AdaptiveTerminationCriteria;
  language: LanguageConfig;
};

/** Adaptive exam termination rules. */
export type AdaptiveTerminationCriteria = {
  minQuestions: number;
  maxQuestions: number;
  standardErrorThreshold?: number;
  confidenceThreshold?: number;
};

/** Adaptive exam session with ability estimate. */
export type AdaptiveExamSession = {
  id: string;
  userId: string;
  config: AdaptiveExamConfig;
  questionIds: string[];
  administeredQuestions: AdaptiveQuestionRecord[];
  currentAbilityEstimate: number;
  standardError: number;
  status: ExamSessionStatus;
  startedAt: string;
  completedAt?: string;
};

/** Record of an adaptively administered question. */
export type AdaptiveQuestionRecord = {
  questionId: string;
  difficulty: string;
  isCorrect: boolean;
  abilityBefore: number;
  abilityAfter: number;
  administeredAt: string;
};

/** Exam review snapshot after completion. */
export type ExamReview = {
  sessionId: string;
  sessionType: "practice" | "mock_exam" | "adaptive_exam";
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  flaggedCount: number;
  timeSpentSeconds: number;
  questionReviews: QuestionReviewItem[];
};

/** Individual question in exam review. */
export type QuestionReviewItem = {
  questionId: string;
  index: number;
  submittedAnswer?: string | string[] | Record<string, string>;
  correctAnswer: string | string[] | Record<string, string>;
  isCorrect: boolean;
  timeSpentSeconds: number;
  hintUsed: boolean;
  flagged: boolean;
};

/** Hint request and response. */
export type HintRequest = {
  questionId: string;
  sessionId: string;
  hintLevel: number;
};

export type HintResponse = {
  questionId: string;
  hintLevel: number;
  hint: string;
  memoryHint?: string;
  remainingHints: number;
};

/** Difficulty assessment input. */
export type DifficultyAssessmentInput = {
  questionId: string;
  type: string;
  estimatedTimeSeconds: number;
  historicalAccuracy?: number;
  averageTimeSeconds?: number;
  discriminationIndex?: number;
};

/** Difficulty assessment output. */
export type DifficultyAssessment = {
  questionId: string;
  assessedDifficulty: string;
  confidence: number;
  factors: DifficultyFactor[];
};

export type DifficultyFactor = {
  name: string;
  weight: number;
  value: number;
};

/** Scoring configuration. */
export type ScoringConfig = {
  strategy: ScoringStrategy;
  pointsPerQuestion?: number;
  negativeMarkingRatio?: number;
  partialCreditEnabled?: boolean;
  passingScorePercent?: number;
};

/** Score breakdown for a session. */
export type ScoreBreakdown = {
  totalScore: number;
  maxScore: number;
  percentCorrect: number;
  passed: boolean;
  byTopic: Record<string, { correct: number; total: number; score: number }>;
  byDomain: Record<string, { correct: number; total: number; score: number }>;
  byDifficulty: Record<string, { correct: number; total: number; score: number }>;
};

/** Timer state for timed sessions. */
export type TimerState = {
  sessionId: string;
  totalSeconds?: number;
  elapsedSeconds: number;
  remainingSeconds?: number;
  isPaused: boolean;
  isExpired: boolean;
  lastTickAt: string;
};

/** Bookmark record. */
export type QuestionBookmark = {
  id: string;
  userId: string;
  questionId: string;
  note?: string;
  tags?: string[];
  createdAt: string;
};

/** Mistake bank entry. */
export type MistakeEntry = {
  id: string;
  userId: string;
  questionId: string;
  incorrectCount: number;
  lastIncorrectAt: string;
  lastSubmittedAnswer?: string | string[] | Record<string, string>;
  resolved: boolean;
  resolvedAt?: string;
};
