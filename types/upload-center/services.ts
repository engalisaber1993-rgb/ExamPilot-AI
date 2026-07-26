/**
 * Universal Upload Center — service interface contracts.
 * Implementations are injected; no AI or OCR logic in interfaces.
 */

import type {
  FlashcardRef,
  KnowledgeGraphRef,
  MetadataExtractionRef,
  MockExamRef,
  ParsedUploadDocument,
  PublishingRef,
  QuestionExtractionRef,
  StudyPlanRef,
  SummaryRef,
  TranslationRef,
  UploadPipelineContext,
  UploadPipelineOptions,
  UploadPipelineResult,
  UploadStageResult,
} from "./pipeline";
import type { UploadServiceResult } from "./result";
import type {
  UploadChunkRequest,
  UploadInitResult,
  UploadListQuery,
  UploadListResult,
  UploadRecord,
  UploadRequest,
} from "./upload";
import type { LearningResourceDescriptor, UploadLearningResource } from "./learning-resource";
import type { ResourceMetadata } from "./metadata";
import type { UploadWorkerJob, UploadWorkerJobRecord } from "./worker";

/** Upload service — handles file ingestion and storage. */
export interface IUploadService {
  upload(request: UploadRequest): Promise<UploadServiceResult<UploadInitResult>>;
  uploadChunk(chunk: UploadChunkRequest): Promise<UploadServiceResult<void>>;
  getById(uploadId: string): Promise<UploadServiceResult<UploadRecord>>;
  list(query: UploadListQuery): Promise<UploadServiceResult<UploadListResult>>;
  cancel(uploadId: string): Promise<UploadServiceResult<void>>;
}

/** OCR interface — external OCR provider integration point. */
export interface IOcrService {
  process(
    context: UploadPipelineContext
  ): Promise<UploadServiceResult<UploadStageResult<{ pageCount?: number; confidence?: number }>>>;
  shouldSkip(context: UploadPipelineContext): boolean;
}

/** Parser service — extracts structured content from uploaded files. */
export interface IParserService {
  parse(
    context: UploadPipelineContext
  ): Promise<UploadServiceResult<UploadStageResult<ParsedUploadDocument>>>;
  canParse(mimeType: string, format: string): boolean;
}

/** Metadata extraction service — derives resource metadata from parsed content. */
export interface IMetadataExtractionService {
  extract(
    context: UploadPipelineContext,
    parsed: ParsedUploadDocument
  ): Promise<UploadServiceResult<UploadStageResult<MetadataExtractionRef>>>;
}

/** Analysis service — AI analysis interface (no AI implementation). */
export interface IAnalysisService {
  analyze(
    context: UploadPipelineContext,
    parsed: ParsedUploadDocument,
    extracted: MetadataExtractionRef
  ): Promise<UploadServiceResult<UploadStageResult<ResourceMetadata>>>;
}

/** Knowledge graph service — builds graph from analyzed content. */
export interface IKnowledgeGraphService {
  build(
    context: UploadPipelineContext,
    parsed: ParsedUploadDocument
  ): Promise<UploadServiceResult<UploadStageResult<KnowledgeGraphRef>>>;
}

/** Question extraction service — extracts assessment items. */
export interface IQuestionExtractionService {
  extract(
    context: UploadPipelineContext,
    parsed: ParsedUploadDocument
  ): Promise<UploadServiceResult<UploadStageResult<QuestionExtractionRef>>>;
}

/** Summary service — generates summaries from content. */
export interface ISummaryService {
  generate(
    context: UploadPipelineContext,
    parsed: ParsedUploadDocument
  ): Promise<UploadServiceResult<UploadStageResult<SummaryRef>>>;
}

/** Flashcard service — generates flashcards from content. */
export interface IFlashcardService {
  generate(
    context: UploadPipelineContext,
    parsed: ParsedUploadDocument
  ): Promise<UploadServiceResult<UploadStageResult<FlashcardRef>>>;
}

/** Mock exam service — generates mock exams from extracted questions. */
export interface IMockExamService {
  generate(
    context: UploadPipelineContext,
    parsed: ParsedUploadDocument
  ): Promise<UploadServiceResult<UploadStageResult<MockExamRef>>>;
}

/** Study plan service — generates study plans from content. */
export interface IStudyPlanService {
  generate(
    context: UploadPipelineContext,
    parsed: ParsedUploadDocument
  ): Promise<UploadServiceResult<UploadStageResult<StudyPlanRef>>>;
}

/** Translation service — translates content to target locales. */
export interface ITranslationService {
  translate(
    context: UploadPipelineContext,
    resource: UploadLearningResource,
    targetLocales: string[]
  ): Promise<UploadServiceResult<UploadStageResult<TranslationRef[]>>>;
}

/** Publishing service — publishes learning resource to platform. */
export interface IPublishingService {
  publish(
    context: UploadPipelineContext,
    resource: UploadLearningResource
  ): Promise<UploadServiceResult<UploadStageResult<PublishingRef>>>;
}

/** Virus scan interface — external scanner integration point. */
export interface IVirusScanService {
  scan(
    context: UploadPipelineContext
  ): Promise<UploadServiceResult<UploadStageResult<{ verdict: string }>>>;
}

/** Pipeline orchestrator — runs full upload pipeline. */
export interface IUploadPipelineService {
  process(
    uploadId: string,
    options?: UploadPipelineOptions
  ): Promise<UploadServiceResult<UploadPipelineResult>>;
  enqueue(
    uploadId: string,
    options?: UploadPipelineOptions
  ): Promise<UploadServiceResult<UploadWorkerJob>>;
}

/** Job queue interface — for background workers at scale. */
export interface IUploadJobQueue {
  enqueue(job: UploadWorkerJob): Promise<UploadServiceResult<UploadWorkerJobRecord>>;
  claim(workerId: string, partitionKey?: string): Promise<UploadServiceResult<UploadWorkerJobRecord | null>>;
  complete(jobId: string, result?: unknown): Promise<UploadServiceResult<void>>;
  fail(jobId: string, error: string): Promise<UploadServiceResult<void>>;
  retry(jobId: string): Promise<UploadServiceResult<UploadWorkerJobRecord>>;
  getStats(): Promise<UploadServiceResult<import("./worker").QueueStats>>;
  list?(query: import("./worker").JobListQuery): Promise<UploadServiceResult<import("./worker").JobListResult>>;
}

/** Storage interface — abstract file persistence for scale. */
export interface IUploadStorage {
  put(key: string, data: ArrayBuffer | Buffer, metadata?: Record<string, unknown>): Promise<UploadServiceResult<{ key: string; checksum: string }>>;
  get(key: string): Promise<UploadServiceResult<ArrayBuffer>>;
  delete(key: string): Promise<UploadServiceResult<void>>;
  exists(key: string): Promise<UploadServiceResult<boolean>>;
}

/** Upload store — metadata persistence (DB abstraction). */
export interface IUploadStore {
  save(metadata: import("./metadata").UploadMetadata): Promise<UploadServiceResult<void>>;
  update(uploadId: string, patch: Partial<import("./metadata").UploadMetadata>): Promise<UploadServiceResult<void>>;
  findById(uploadId: string): Promise<UploadServiceResult<import("./metadata").UploadMetadata | null>>;
  findByIdempotencyKey(key: string): Promise<UploadServiceResult<import("./metadata").UploadMetadata | null>>;
  list(query: UploadListQuery): Promise<UploadServiceResult<UploadListResult>>;
  saveLearningResource(resource: UploadLearningResource): Promise<UploadServiceResult<void>>;
  findLearningResource(uploadId: string): Promise<UploadServiceResult<UploadLearningResource | null>>;
}

/** Background worker processor interface. */
export interface IUploadWorkerProcessor {
  readonly workerId: string;
  start(): Promise<void>;
  stop(): Promise<void>;
  processJob(job: UploadWorkerJob): Promise<UploadServiceResult<UploadPipelineResult>>;
}

/** Background worker pool — manages multiple workers against a shared queue. */
export interface IUploadWorkerPool {
  readonly poolId: string;
  readonly workerCount: number;
  start(): Promise<void>;
  stop(): Promise<void>;
  poll(): Promise<void>;
  getActiveWorkers(): string[];
}

/** Reusable upload engine — high-level facade for upload + pipeline orchestration. */
export interface IUploadEngine {
  uploadAndProcess(
    request: UploadRequest,
    options?: UploadPipelineOptions
  ): Promise<UploadServiceResult<UploadPipelineResult>>;
  uploadAndEnqueue(
    request: UploadRequest,
    options?: UploadPipelineOptions
  ): Promise<UploadServiceResult<{ uploadId: string; jobId: string }>>;
  getResource(uploadId: string): Promise<UploadServiceResult<UploadRecord>>;
  buildDescriptor(
    metadata: ResourceMetadata,
    extracted?: MetadataExtractionRef
  ): LearningResourceDescriptor;
}
