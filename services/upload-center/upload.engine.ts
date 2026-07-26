/**
 * Universal Upload Center — reusable upload engine.
 * High-level facade combining upload ingestion and pipeline orchestration.
 */

import type {
  IUploadEngine,
  IUploadPipelineService,
  IUploadService,
  LearningResourceDescriptor,
  MetadataExtractionRef,
  ResourceMetadata,
  UploadPipelineOptions,
  UploadPipelineResult,
  UploadRecord,
  UploadRequest,
  UploadServiceResult,
} from "@/types/upload-center";
import {
  ProcessingStatus,
  ResourceStatus,
} from "@/types/upload-center";
import { uploadPipelineService } from "./pipeline.service";
import { uploadService } from "./upload.service";

export function createUploadEngine(
  upload: IUploadService = uploadService,
  pipeline: IUploadPipelineService = uploadPipelineService
): IUploadEngine {
  return {
    buildDescriptor(
      metadata: ResourceMetadata,
      extracted?: MetadataExtractionRef
    ): LearningResourceDescriptor {
      const source = extracted?.extracted;

      return {
        title: source?.title ?? metadata.title ?? metadata.originalFilename,
        description: source?.description ?? metadata.description,
        language: source?.language ?? metadata.language,
        originalLanguage:
          source?.originalLanguage ?? metadata.originalLanguage ?? metadata.language,
        author: source?.author ?? metadata.author,
        source: source?.source ?? metadata.source,
        tags: source?.tags ?? metadata.tags,
        keywords: source?.keywords ?? metadata.keywords ?? metadata.tags,
        difficulty: source?.difficulty ?? metadata.difficulty,
        estimatedStudyTimeMinutes:
          source?.estimatedStudyTimeMinutes ?? metadata.estimatedStudyTimeMinutes,
        certification: source?.certification ?? metadata.programId,
        certificationName: source?.certificationName ?? metadata.programName,
        courseId: source?.courseId ?? metadata.courseId,
        courseName: source?.courseName ?? metadata.courseName,
        visibility: metadata.tier,
        status:
          metadata.resourceStatus ??
          (metadata.status === ProcessingStatus.COMPLETED
            ? ResourceStatus.READY
            : ResourceStatus.PROCESSING),
        qualityScore: metadata.qualityScore,
        processingStatus: metadata.status,
        resourceVersion: metadata.resourceVersion ?? 1,
      };
    },

    async uploadAndProcess(
      request: UploadRequest,
      options?: UploadPipelineOptions
    ): Promise<UploadServiceResult<UploadPipelineResult>> {
      const uploadResult = await upload.upload(request);
      if (!uploadResult.success) return uploadResult;

      return pipeline.process(uploadResult.data.uploadId, options);
    },

    async uploadAndEnqueue(
      request: UploadRequest,
      options?: UploadPipelineOptions
    ): Promise<UploadServiceResult<{ uploadId: string; jobId: string }>> {
      const uploadResult = await upload.upload(request);
      if (!uploadResult.success) return uploadResult;

      const enqueueResult = await pipeline.enqueue(
        uploadResult.data.uploadId,
        { ...options, async: true }
      );
      if (!enqueueResult.success) return enqueueResult;

      return {
        success: true,
        data: {
          uploadId: uploadResult.data.uploadId,
          jobId: enqueueResult.data.jobId,
        },
      };
    },

    async getResource(uploadId: string): Promise<UploadServiceResult<UploadRecord>> {
      return upload.getById(uploadId);
    },
  };
}

export const uploadEngine = createUploadEngine();
