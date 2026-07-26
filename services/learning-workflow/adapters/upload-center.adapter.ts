/**
 * Enterprise Learning Workflow Engine — Upload Center adapter.
 */

import type { LearningResource } from "@/types/content";
import {
  ContentSource,
  ContentType,
  ContentVisibility,
  EducationContext,
  ImportStatus,
  LearningOutputType,
} from "@/types/content";
import type { UploadLearningResource } from "@/types/upload-center";
import type { IUploadCenterWorkflowAdapter } from "@/types/learning-workflow";

export function createUploadCenterWorkflowAdapter(): IUploadCenterWorkflowAdapter {
  return {
    fromUploadResources(resources) {
      return resources.map((r) => mapUploadToLearningResource(r));
    },

    extractCompletedResources(resources) {
      return resources
        .filter((r) => r.status === "completed")
        .map((r) => ({
          resourceId: r.id,
          resourceType: r.descriptor.certification,
          topicId: r.descriptor.tags[0],
          completedAt: r.updatedAt,
          timeSpentMinutes: r.descriptor.estimatedStudyTimeMinutes ?? 0,
        }));
    },
  };
}

function mapUploadToLearningResource(upload: UploadLearningResource): LearningResource {
  const body = upload.descriptor.description ?? "";
  return {
    id: upload.id,
    importId: upload.uploadId,
    payload: {
      type: ContentType.SUMMARY,
      data: {
        id: upload.id,
        sourceId: upload.uploadId,
        sourceType: "topic",
        title: upload.descriptor.title,
        body,
        keyPoints: upload.descriptor.keywords,
        wordCount: body.split(/\s+/).filter(Boolean).length,
      },
    },
    metadata: {
      id: upload.id,
      title: upload.descriptor.title,
      description: upload.descriptor.description,
      source: ContentSource.PDF,
      language: upload.descriptor.language,
      visibility: ContentVisibility.PRIVATE,
      educationContext: EducationContext.PROFESSIONAL,
      programId: upload.descriptor.certification,
      programName: upload.descriptor.certificationName ?? upload.descriptor.certification,
      tags: upload.descriptor.tags,
      status: ImportStatus.COMPLETED,
      importedAt: upload.createdAt,
      processedAt: upload.updatedAt,
    },
    visibility: ContentVisibility.PRIVATE,
    outputTargets: [LearningOutputType.STUDY_PLANS],
    version: upload.version,
    createdAt: upload.createdAt,
    updatedAt: upload.updatedAt,
  };
}

export const uploadCenterWorkflowAdapter = createUploadCenterWorkflowAdapter();
