/**
 * AI Processing Engine — type barrel.
 */

export {
  AiProcessingStage,
  AI_PROCESSING_PIPELINE_ORDER,
  AiProcessingStatus,
  AiProviderType,
  AiModelCapability,
  AiJobPriority,
  ConfidenceBand,
  QualityBand,
} from "./enums";

export type {
  AiProcessingStage as AiProcessingStageType,
  AiProcessingStatus as AiProcessingStatusType,
  AiProviderType as AiProviderTypeValue,
  AiModelCapability as AiModelCapabilityType,
  AiJobPriority as AiJobPriorityType,
  ConfidenceBand as ConfidenceBandType,
  QualityBand as QualityBandType,
} from "./enums";

export { AiProcessingErrorCode } from "./result";

export type {
  AiProcessingServiceResult,
  AiProcessingServiceError,
  AiProcessingErrorCode as AiProcessingErrorCodeType,
} from "./result";

export type {
  AiProcessingContent,
  AiProcessingSection,
  AiProcessingInput,
} from "./input";

export type {
  AiPipelineError,
  AiStageResult,
  AiProcessingContext,
  AiProcessingOptions,
  AiProcessingResult,
  LanguageDetectionRef,
  ContentSegmentationRef,
  TopicDetectionRef,
  AiKnowledgeGraphRef,
  KeywordExtractionRef,
  DifficultyAnalysisRef,
  AiSummaryRef,
  AiFlashcardRef,
  AiQuestionRef,
  AiMockExamRef,
  AiStudyPlanRef,
  AiTranslationRef,
  AiPublishingRef,
} from "./pipeline";

export type {
  ConfidenceScore,
  QualityScore,
  ProcessingScoreSummary,
} from "./scoring";

export type {
  AiProviderConfig,
  AiModelDescriptor,
  AiCompletionRequest,
  AiCompletionResponse,
  AiEmbeddingRequest,
  AiEmbeddingResponse,
  AiProviderHealth,
  IAiProvider,
  IAiProviderRegistry,
} from "./provider";

export type {
  ProcessingHistoryEntry,
  ProcessingVersionRecord,
  ProcessingHistoryQuery,
  ProcessingHistoryResult,
} from "./history";

export {
  AiWorkerJobType,
  AiWorkerJobStatus,
} from "./worker";

export type {
  AiWorkerJobType as AiWorkerJobTypeValue,
  AiWorkerJobStatus as AiWorkerJobStatusType,
  AiWorkerJob,
  AiWorkerJobRecord,
  AiQueueStats,
  AiJobListQuery,
  AiJobListResult,
  AiWorkerHeartbeat,
} from "./worker";

export type {
  ILanguageDetectionService,
  IContentSegmentationService,
  ITopicDetectionService,
  IAiKnowledgeGraphService,
  IKeywordExtractionService,
  IDifficultyAnalysisService,
  IAiSummaryService,
  IAiFlashcardService,
  IAiQuestionService,
  IAiMockExamService,
  IAiStudyPlanService,
  IAiTranslationService,
  IAiPublishingService,
  IQualityScoringService,
  IRetryPolicyService,
  IAiProcessingStore,
  IAiProcessingJobQueue,
  IAiProcessingPipelineService,
  IAiProcessingWorkerProcessor,
  IAiProcessingEngine,
  ILearningResourceAdapter,
} from "./services";
