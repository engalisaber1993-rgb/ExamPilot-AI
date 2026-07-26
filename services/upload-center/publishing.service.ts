/**
 * Universal Upload Center — publishing service.
 * Publishes learning resources to the platform (interface only).
 */

import type {
  IPublishingService,
  PublishingRef,
  UploadLearningResource,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

export function createPublishingService(): IPublishingService {
  return {
    async publish(
      context: UploadPipelineContext,
      resource: UploadLearningResource
    ): Promise<UploadServiceResult<UploadStageResult<PublishingRef>>> {
      const start = Date.now();

      const slug = `${resource.metadata.programId}-${resource.uploadId}`.toLowerCase().replace(/[^a-z0-9-]/g, "-");

      const ref: PublishingRef = {
        publishedResourceId: `pub_${resource.uploadId}`,
        slug,
        publishedAt: new Date().toISOString(),
      };

      const stageResult: UploadStageResult<PublishingRef> = {
        stage: UploadPipelineStage.PUBLISHING,
        success: true,
        data: ref,
        errors: [],
        warnings: ["Publishing stub — persistence to PublishedResource not yet wired"],
        durationMs: Date.now() - start,
      };

      void context;
      return { success: true, data: stageResult };
    },
  };
}

export const publishingService = createPublishingService();
