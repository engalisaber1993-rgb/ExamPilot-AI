/**
 * Universal Upload Center — type barrel.
 */

export {
  UploadFormat,
  UploadMimeType,
  ResourceTier,
  ResourceVisibility,
  ResourceStatus,
  ResourceDifficulty,
  ProcessingStatus,
  UploadPipelineStage,
  UPLOAD_PIPELINE_ORDER,
  JobPriority,
  VirusScanVerdict,
} from "./enums";

export type {
  UploadFormat as UploadFormatType,
  ResourceTier as ResourceTierType,
  ResourceVisibility as ResourceVisibilityType,
  ResourceStatus as ResourceStatusType,
  ResourceDifficulty as ResourceDifficultyType,
  ProcessingStatus as ProcessingStatusType,
  UploadPipelineStage as UploadPipelineStageType,
  JobPriority as JobPriorityType,
  VirusScanVerdict as VirusScanVerdictType,
} from "./enums";

export type {
  UploadMetadata,
  ExtractedMetadata,
  VirusScanMetadata,
  OcrMetadata,
  AnalysisMetadata,
  PublishingMetadata,
  ResourceMetadata,
} from "./metadata";

export type {
  DerivedArtifactRef,
  LearningResourceDescriptor,
  UploadLearningResource,
} from "./learning-resource";

export type {
  UploadPayload,
  UploadRequest,
  UploadInitResult,
  UploadChunkRequest,
  UploadListQuery,
  UploadListResult,
  UploadRecord,
} from "./upload";

export type {
  UploadPipelineError,
  UploadStageResult,
  UploadPipelineContext,
  UploadPipelineOptions,
  UploadPipelineResult,
  ParsedUploadDocument,
  ParsedUploadSection,
  MetadataExtractionRef,
  KnowledgeGraphRef,
  QuestionExtractionRef,
  SummaryRef,
  FlashcardRef,
  MockExamRef,
  StudyPlanRef,
  TranslationRef,
  PublishingRef,
} from "./pipeline";

export {
  WorkerJobType,
  WorkerJobStatus,
} from "./worker";

export type {
  WorkerJobType as WorkerJobTypeValue,
  WorkerJobStatus as WorkerJobStatusType,
  UploadWorkerJob,
  UploadWorkerJobRecord,
  ProcessingQueueModel,
  StageProgressModel,
  WorkerHeartbeat,
  QueueStats,
  JobListQuery,
  JobListResult,
  WorkerPoolConfig,
} from "./worker";

export {
  UploadErrorCode,
} from "./result";

export type {
  UploadServiceResult,
  UploadServiceError,
  UploadErrorCode as UploadErrorCodeType,
} from "./result";

export type {
  IUploadService,
  IOcrService,
  IParserService,
  IMetadataExtractionService,
  IAnalysisService,
  IKnowledgeGraphService,
  IQuestionExtractionService,
  ISummaryService,
  IFlashcardService,
  IMockExamService,
  IStudyPlanService,
  ITranslationService,
  IPublishingService,
  IVirusScanService,
  IUploadPipelineService,
  IUploadJobQueue,
  IUploadStorage,
  IUploadStore,
  IUploadWorkerProcessor,
  IUploadWorkerPool,
  IUploadEngine,
} from "./services";
