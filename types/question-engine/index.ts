/**
 * Enterprise Question Engine — type barrel export.
 */

export {
  QuestionType,
  QuestionDifficulty,
  QuestionVisibility,
  QuestionStatus,
  QuestionSource,
  TextDirection,
  PracticeMode,
  MockExamMode,
  ExamSessionStatus,
  AdaptiveStrategy,
  ScoringStrategy,
  AnalyticsPeriod,
  DuplicateMatchLevel,
} from "./enums";

export type {
  QuestionType as QuestionTypeValue,
  QuestionDifficulty as QuestionDifficultyValue,
  QuestionVisibility as QuestionVisibilityValue,
  QuestionStatus as QuestionStatusValue,
  QuestionSource as QuestionSourceValue,
  TextDirection as TextDirectionValue,
  PracticeMode as PracticeModeValue,
  MockExamMode as MockExamModeValue,
  ExamSessionStatus as ExamSessionStatusValue,
  AdaptiveStrategy as AdaptiveStrategyValue,
  ScoringStrategy as ScoringStrategyValue,
  AnalyticsPeriod as AnalyticsPeriodValue,
  DuplicateMatchLevel as DuplicateMatchLevelValue,
} from "./enums";

export { RTL_LANGUAGES, resolveTextDirection } from "./localization";

export type {
  LocalizedText,
  LocalizedChoice,
  BilingualDisplay,
  LanguageConfig,
} from "./localization";

export type {
  QuestionAttachment,
  QuestionTable,
  QuestionEquation,
  LearningResourceReference,
  ProgramContext,
  EnterpriseQuestion,
  QuestionRef,
  QuestionVersion,
  DuplicateMatch,
  QuestionImportMapping,
  QuestionBankQuery,
  QuestionBankResult,
} from "./question";

export type {
  QuestionKeywordSet,
  KeywordSearchQuery,
  KeywordSearchResult,
  KeywordExtractionInput,
  KeywordExtractionOutput,
} from "./keyword";

export type {
  ChoiceExplanation,
  QuestionExplanationSet,
  ExplanationResourceRef,
  ExplanationRequest,
  ExplanationResponse,
} from "./explanation";

export type {
  PracticeSessionConfig,
  PracticeSession,
  AnswerSubmission,
  AnswerEvaluation,
  MockExamBlueprint,
  MockExamSection,
  MockExamSession,
  AdaptiveExamConfig,
  AdaptiveTerminationCriteria,
  AdaptiveExamSession,
  AdaptiveQuestionRecord,
  ExamReview,
  QuestionReviewItem,
  HintRequest,
  HintResponse,
  DifficultyAssessmentInput,
  DifficultyAssessment,
  DifficultyFactor,
  ScoringConfig,
  ScoreBreakdown,
  TimerState,
  QuestionBookmark,
  MistakeEntry,
} from "./session";

export type {
  QuestionAttemptRecord,
  TopicAnalytics,
  DomainAnalytics,
  ProgressSnapshot,
  LearningTrendPoint,
  UserAnalytics,
  AnalyticsQuery,
  ReadinessInput,
  ReadinessAssessment,
  ReadinessFactor,
} from "./analytics";

export {
  QuestionErrorCode,
} from "./result";

export type {
  QuestionServiceResult,
  QuestionServiceError,
  QuestionErrorCode as QuestionErrorCodeType,
} from "./result";

export type {
  IQuestionStore,
  ISessionStore,
  IUserInteractionStore,
} from "./store";

export type {
  IQuestionBankService,
  IQuestionService,
  IKeywordEngine,
  IExplanationEngine,
  IHintEngine,
  IDifficultyEngine,
  IScoringEngine,
  ITimerEngine,
  IBookmarkEngine,
  IMistakeBankEngine,
  IReviewEngine,
  IPracticeEngine,
  IMockExamEngine,
  IAdaptiveExamEngine,
  IAnalyticsEngine,
  IQuestionEngine,
} from "./services";

export type {
  UploadQuestionImportInput,
  ContentQuestionImportInput,
  BrainAttemptExport,
  QuestionEngineAuthContext,
  IContentQuestionAdapter,
  IAiBrainQuestionAdapter,
  IUploadCenterQuestionAdapter,
} from "./integration";
