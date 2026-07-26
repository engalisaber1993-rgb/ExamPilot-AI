/**
 * Universal Upload Center — pipeline orchestrator.
 * Runs the full upload → publish pipeline with injectable stage services.
 */

import type {
  IAnalysisService,
  IFlashcardService,
  IKnowledgeGraphService,
  IMetadataExtractionService,
  IOcrService,
  IPublishingService,
  IQuestionExtractionService,
  ISummaryService,
  ITranslationService,
  IUploadJobQueue,
  IUploadPipelineService,
  IUploadStore,
  IVirusScanService,
  LearningResourceDescriptor,
  MetadataExtractionRef,
  UploadLearningResource,
  UploadPipelineContext,
  UploadPipelineOptions,
  UploadPipelineResult,
  UploadServiceResult,
  UploadStageResult,
  UploadWorkerJob,
  ResourceMetadata,
} from "@/types/upload-center";
import {
  ProcessingStatus,
  ResourceStatus,
  UploadErrorCode,
  UploadPipelineStage,
  UPLOAD_PIPELINE_ORDER,
} from "@/types/upload-center";
import { analysisService } from "./analysis.service";
import { flashcardService } from "./flashcard.service";
import { knowledgeGraphService } from "./knowledge-graph.service";
import { metadataExtractionService } from "./metadata-extraction.service";
import { mockExamService } from "./mock-exam.service";
import { ocrService } from "./ocr.service";
import { parserService } from "./parser.service";
import { publishingService } from "./publishing.service";
import { questionExtractionService } from "./question-extraction.service";
import { studyPlanService } from "./study-plan.service";
import { summaryService } from "./summary.service";
import { translationService } from "./translation.service";
import { uploadService } from "./upload.service";
import { validationService } from "./validation.service";
import { virusScanService } from "./virus-scan.service";
import {
  createProcessUploadJob,
  inMemoryUploadJobQueue,
} from "./queue/in-memory-upload.queue";
import { inMemoryUploadStore } from "./store/in-memory-upload.store";
import { createServiceError, nowIso } from "./utils/upload.utils";

export type UploadPipelineDependencies = {
  store?: IUploadStore;
  jobQueue?: IUploadJobQueue;
  virusScan?: IVirusScanService;
  ocr?: IOcrService;
  parser?: typeof parserService;
  metadataExtraction?: IMetadataExtractionService;
  analysis?: IAnalysisService;
  knowledgeGraph?: IKnowledgeGraphService;
  questionExtraction?: IQuestionExtractionService;
  summary?: ISummaryService;
  flashcard?: IFlashcardService;
  mockExam?: typeof mockExamService;
  studyPlan?: typeof studyPlanService;
  translation?: ITranslationService;
  publishing?: IPublishingService;
};

function buildDescriptor(
  metadata: import("@/types/upload-center").ResourceMetadata,
  extracted?: MetadataExtractionRef
): LearningResourceDescriptor {
  const fields = extracted?.extracted;

  return {
    title: fields?.title ?? metadata.title ?? metadata.originalFilename,
    description: fields?.description ?? metadata.description,
    language: fields?.language ?? metadata.language,
    originalLanguage:
      fields?.originalLanguage ?? metadata.originalLanguage ?? metadata.language,
    author: fields?.author ?? metadata.author,
    source: fields?.source ?? metadata.source,
    tags: fields?.tags ?? metadata.tags,
    keywords: fields?.keywords ?? metadata.keywords ?? metadata.tags,
    difficulty: fields?.difficulty ?? metadata.difficulty,
    estimatedStudyTimeMinutes:
      fields?.estimatedStudyTimeMinutes ?? metadata.estimatedStudyTimeMinutes,
    certification: fields?.certification ?? metadata.programId,
    certificationName: fields?.certificationName ?? metadata.programName,
    courseId: fields?.courseId ?? metadata.courseId,
    courseName: fields?.courseName ?? metadata.courseName,
    visibility: metadata.tier,
    status: ResourceStatus.PROCESSING,
    qualityScore: metadata.qualityScore,
    processingStatus: metadata.status,
    resourceVersion: metadata.resourceVersion ?? 1,
  };
}

function buildLearningResource(
  context: UploadPipelineContext,
  descriptor: LearningResourceDescriptor,
  metadata: import("@/types/upload-center").ResourceMetadata
): UploadLearningResource {
  const now = nowIso();
  return {
    id: `lr_${context.uploadId}`,
    uploadId: context.uploadId,
    descriptor,
    metadata,
    tier: context.metadata.tier,
    status: ProcessingStatus.PROCESSING,
    questionIds: [],
    summaryIds: [],
    flashcardIds: [],
    mockExamIds: [],
    studyPlanIds: [],
    translationIds: {},
    derivedArtifacts: [],
    version: descriptor.resourceVersion,
    createdAt: now,
    updatedAt: now,
  };
}

function shouldSkipStage(
  stage: UploadPipelineStage,
  options?: UploadPipelineOptions
): boolean {
  return options?.skipStages?.includes(stage) ?? false;
}

export function createUploadPipelineService(
  deps: UploadPipelineDependencies = {}
): IUploadPipelineService {
  const store = deps.store ?? inMemoryUploadStore;
  const jobQueue = deps.jobQueue ?? inMemoryUploadJobQueue;
  const virusScan = deps.virusScan ?? virusScanService;
  const ocr = deps.ocr ?? ocrService;
  const parser = deps.parser ?? parserService;
  const metadataExtraction = deps.metadataExtraction ?? metadataExtractionService;
  const analysis = deps.analysis ?? analysisService;
  const knowledgeGraph = deps.knowledgeGraph ?? knowledgeGraphService;
  const questionExtraction = deps.questionExtraction ?? questionExtractionService;
  const summary = deps.summary ?? summaryService;
  const flashcard = deps.flashcard ?? flashcardService;
  const mockExam = deps.mockExam ?? mockExamService;
  const studyPlan = deps.studyPlan ?? studyPlanService;
  const translation = deps.translation ?? translationService;
  const publishing = deps.publishing ?? publishingService;

  return {
    async enqueue(
      uploadId: string,
      options?: UploadPipelineOptions
    ): Promise<UploadServiceResult<UploadWorkerJob>> {
      const metaResult = await store.findById(uploadId);
      if (!metaResult.success) return metaResult as UploadServiceResult<UploadWorkerJob>;
      if (!metaResult.data) {
        return {
          success: false,
          error: createServiceError(UploadErrorCode.NOT_FOUND, `Upload ${uploadId} not found`),
        };
      }

      const job = createProcessUploadJob(
        uploadId,
        metaResult.data.partitionKey,
        options
      );

      const enqueueResult = await jobQueue.enqueue(job);
      if (!enqueueResult.success) return enqueueResult as UploadServiceResult<UploadWorkerJob>;

      await store.update(uploadId, {
        status: ProcessingStatus.QUEUED,
        currentStage: UploadPipelineStage.UPLOAD,
      });

      return { success: true, data: job };
    },

    async process(
      uploadId: string,
      options?: UploadPipelineOptions
    ): Promise<UploadServiceResult<UploadPipelineResult>> {
      const pipelineStart = Date.now();
      const stages: UploadStageResult[] = [];

      const metaResult = await store.findById(uploadId);
      if (!metaResult.success) return metaResult as UploadServiceResult<UploadPipelineResult>;
      if (!metaResult.data) {
        return {
          success: false,
          error: createServiceError(UploadErrorCode.NOT_FOUND, `Upload ${uploadId} not found`),
        };
      }

      const context: UploadPipelineContext = {
        uploadId,
        metadata: metaResult.data,
        stageResults: stages,
        storageKey: metaResult.data.storageKey,
      };

      await store.update(uploadId, {
        status: ProcessingStatus.PROCESSING,
        processingStartedAt: nowIso(),
      });

      // ── Validation ──────────────────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.VALIDATION, options)) {
        const validation = validationService.validateContext(context);
        stages.push(validation);
        if (!validation.success) {
          return buildFailureResult(context, stages, pipelineStart, store);
        }
      }

      // ── Virus Scan ──────────────────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.VIRUS_SCAN, options)) {
        const scanResult = await virusScan.scan(context);
        if (!scanResult.success) return scanResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(scanResult.data);
        if (!scanResult.data.success) {
          return buildFailureResult(context, stages, pipelineStart, store);
        }
      }

      // ── OCR ───────────────────────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.OCR, options)) {
        const ocrResult = await ocr.process(context);
        if (!ocrResult.success) return ocrResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(ocrResult.data);
      }

      // ── Parser ────────────────────────────────────────────────────────
      let parsed;
      if (!shouldSkipStage(UploadPipelineStage.PARSER, options)) {
        const parseResult = await parser.parse(context);
        if (!parseResult.success) return parseResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(parseResult.data);
        if (!parseResult.data.success || !parseResult.data.data) {
          return buildFailureResult(context, stages, pipelineStart, store);
        }
        parsed = parseResult.data.data;
        context.contentRef = `parsed/${uploadId}`;
      } else {
        return {
          success: false,
          error: createServiceError(
            UploadErrorCode.STAGE_FAILED,
            "Parser stage cannot be skipped"
          ),
        };
      }

      // ── Metadata Extraction ───────────────────────────────────────────
      let extractedRef: MetadataExtractionRef | undefined;
      if (!shouldSkipStage(UploadPipelineStage.METADATA_EXTRACTION, options)) {
        const extractResult = await metadataExtraction.extract(context, parsed);
        if (!extractResult.success) {
          return extractResult as UploadServiceResult<UploadPipelineResult>;
        }
        stages.push(extractResult.data);
        if (!extractResult.data.success || !extractResult.data.data) {
          return buildFailureResult(context, stages, pipelineStart, store);
        }
        extractedRef = extractResult.data.data;
      } else {
        extractedRef = {
          extracted: {
            title: parsed.title,
            language: context.metadata.language,
            originalLanguage: context.metadata.language,
            tags: context.metadata.tags,
            keywords: context.metadata.tags,
            certification: context.metadata.programId,
            certificationName: context.metadata.programName,
            extractedAt: nowIso(),
          },
          extractedAt: nowIso(),
        };
      }

      // ── AI Analysis ───────────────────────────────────────────────────
      let resourceMetadata: ResourceMetadata = {
        ...context.metadata,
        title: extractedRef.extracted.title,
        extracted: extractedRef.extracted,
      };
      if (!shouldSkipStage(UploadPipelineStage.AI_ANALYSIS, options)) {
        const analysisResult = await analysis.analyze(context, parsed, extractedRef);
        if (!analysisResult.success) return analysisResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(analysisResult.data);
        if (analysisResult.data.data) {
          resourceMetadata = {
            ...analysisResult.data.data,
            extracted:
              analysisResult.data.data.extracted ?? extractedRef.extracted,
          };
        }
      }

      // ── Knowledge Graph ───────────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.KNOWLEDGE_GRAPH, options)) {
        const kgResult = await knowledgeGraph.build(context, parsed);
        if (!kgResult.success) return kgResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(kgResult.data);
      }

      // ── Question Extraction ───────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.QUESTION_EXTRACTION, options)) {
        const qResult = await questionExtraction.extract(context, parsed);
        if (!qResult.success) return qResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(qResult.data);
      }

      // ── Summary ───────────────────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.SUMMARY, options)) {
        const sResult = await summary.generate(context, parsed);
        if (!sResult.success) return sResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(sResult.data);
      }

      // ── Flashcards ────────────────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.FLASHCARDS, options)) {
        const fResult = await flashcard.generate(context, parsed);
        if (!fResult.success) return fResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(fResult.data);
      }

      // ── Mock Exam ─────────────────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.MOCK_EXAM, options)) {
        const mResult = await mockExam.generate(context, parsed);
        if (!mResult.success) return mResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(mResult.data);
      }

      // ── Study Plan ────────────────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.STUDY_PLAN, options)) {
        const spResult = await studyPlan.generate(context, parsed);
        if (!spResult.success) return spResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(spResult.data);
      }

      // ── Build Learning Resource ───────────────────────────────────────
      const descriptor = buildDescriptor(resourceMetadata, extractedRef);
      const learningResource = buildLearningResource(
        context,
        descriptor,
        resourceMetadata
      );
      context.learningResource = learningResource;

      // ── Translation ───────────────────────────────────────────────────
      if (!shouldSkipStage(UploadPipelineStage.TRANSLATION, options)) {
        const locales = options?.targetLocales ?? [];
        const tResult = await translation.translate(context, learningResource, locales);
        if (!tResult.success) return tResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(tResult.data);
        if (tResult.data.data) {
          for (const ref of tResult.data.data) {
            learningResource.translationIds[ref.locale] = ref.resourceId;
          }
        }
      }

      // ── Publishing ────────────────────────────────────────────────────
      let publishedResourceId: string | undefined;
      if (!shouldSkipStage(UploadPipelineStage.PUBLISHING, options) && !options?.dryRun) {
        const pubResult = await publishing.publish(context, learningResource);
        if (!pubResult.success) return pubResult as UploadServiceResult<UploadPipelineResult>;
        stages.push(pubResult.data);
        if (pubResult.data.data) {
          publishedResourceId = pubResult.data.data.publishedResourceId;
          learningResource.publishedResourceId = publishedResourceId;
        }
      }

      // ── Finalize ──────────────────────────────────────────────────────
      const hasSkippedAiStages = stages.some((s) => s.skipped);
      const finalStatus = hasSkippedAiStages
        ? ProcessingStatus.NEEDS_REVIEW
        : ProcessingStatus.COMPLETED;

      learningResource.status = finalStatus;
      learningResource.descriptor = {
        ...descriptor,
        status:
          finalStatus === ProcessingStatus.COMPLETED
            ? ResourceStatus.READY
            : ResourceStatus.PROCESSING,
        processingStatus: finalStatus,
      };
      learningResource.updatedAt = nowIso();

      const completedMetadata: import("@/types/upload-center").ResourceMetadata = {
        ...resourceMetadata,
        status: finalStatus,
        currentStage: UploadPipelineStage.PUBLISHING,
        processingCompletedAt: nowIso(),
        publishing: publishedResourceId
          ? {
              publishedResourceId,
              publishedAt: nowIso(),
              visibility: context.metadata.tier,
              version: 1,
            }
          : undefined,
      };

      if (!options?.dryRun) {
        await store.saveLearningResource(learningResource);
        await store.update(uploadId, {
          status: finalStatus,
          currentStage: UploadPipelineStage.PUBLISHING,
          processingCompletedAt: nowIso(),
        });
      }

      return {
        success: true,
        data: {
          uploadId,
          status: finalStatus,
          metadata: completedMetadata,
          learningResource,
          stages,
          publishedResourceId,
          completedAt: nowIso(),
          totalDurationMs: Date.now() - pipelineStart,
        },
      };
    },
  };
}

async function buildFailureResult(
  context: UploadPipelineContext,
  stages: UploadStageResult[],
  pipelineStart: number,
  store: IUploadStore
): Promise<UploadServiceResult<UploadPipelineResult>> {
  await store.update(context.uploadId, {
    status: ProcessingStatus.FAILED,
    processingCompletedAt: nowIso(),
  });

  return {
    success: true,
    data: {
      uploadId: context.uploadId,
      status: ProcessingStatus.FAILED,
      metadata: { ...context.metadata, title: context.metadata.originalFilename, status: ProcessingStatus.FAILED },
      stages,
      completedAt: nowIso(),
      totalDurationMs: Date.now() - pipelineStart,
    },
  };
}

export const uploadPipelineService = createUploadPipelineService();

/** Ordered list of pipeline stages for documentation and worker routing. */
export { UPLOAD_PIPELINE_ORDER };
