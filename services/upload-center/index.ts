/**
 * Universal Upload Center — service barrel.
 */

export { uploadService, createUploadService } from "./upload.service";
export { parserService, createParserService } from "./parser.service";
export { ocrService, createOcrService } from "./ocr.service";
export { metadataExtractionService, createMetadataExtractionService } from "./metadata-extraction.service";
export { analysisService, createAnalysisService } from "./analysis.service";
export { knowledgeGraphService, createKnowledgeGraphService } from "./knowledge-graph.service";
export { questionExtractionService, createQuestionExtractionService } from "./question-extraction.service";
export { summaryService, createSummaryService } from "./summary.service";
export { flashcardService, createFlashcardService } from "./flashcard.service";
export { mockExamService, createMockExamService } from "./mock-exam.service";
export { studyPlanService, createStudyPlanService } from "./study-plan.service";
export { translationService, createTranslationService } from "./translation.service";
export { publishingService, createPublishingService } from "./publishing.service";
export { virusScanService, createVirusScanService } from "./virus-scan.service";
export { validationService } from "./validation.service";
export {
  uploadPipelineService,
  createUploadPipelineService,
  UPLOAD_PIPELINE_ORDER,
  type UploadPipelineDependencies,
} from "./pipeline.service";
export { uploadWorkerProcessor, createUploadWorkerProcessor } from "./worker.processor";
export { createUploadWorkerPool, defaultUploadWorkerPool } from "./worker.pool";
export { uploadEngine, createUploadEngine } from "./upload.engine";

export { inMemoryUploadStore } from "./store/in-memory-upload.store";
export { inMemoryUploadStorage } from "./store/in-memory-upload.storage";
export {
  inMemoryUploadJobQueue,
  createProcessUploadJob,
} from "./queue/in-memory-upload.queue";
export {
  buildProcessingQueueModel,
  buildStageProgressModel,
  listQueueJobs,
} from "./queue/queue-model";

export {
  SUPPORTED_FORMATS,
  MAX_UPLOAD_SIZE_BYTES,
  detectFormat,
  generateUploadId,
  computePartitionKey,
  computeChecksum,
} from "./utils/upload.utils";
