/**
 * Universal Upload Center — analysis service.
 * AI analysis interface — no AI implementation yet.
 */

import type {
  IAnalysisService,
  MetadataExtractionRef,
  ParsedUploadDocument,
  ResourceMetadata,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

export function createAnalysisService(): IAnalysisService {
  return {
    async analyze(
      context: UploadPipelineContext,
      parsed: ParsedUploadDocument,
      extracted: MetadataExtractionRef
    ): Promise<UploadServiceResult<UploadStageResult<ResourceMetadata>>> {
      const start = Date.now();
      const { metadata } = context;
      const { extracted: fields } = extracted;

      const resourceMetadata: ResourceMetadata = {
        ...metadata,
        title: fields.title ?? parsed.title,
        description: fields.description ?? `Analysis pending for ${parsed.title}`,
        originalLanguage: fields.originalLanguage,
        author: fields.author,
        source: fields.source,
        keywords: fields.keywords,
        difficulty: fields.difficulty,
        estimatedStudyTimeMinutes: fields.estimatedStudyTimeMinutes,
        courseId: fields.courseId,
        courseName: fields.courseName,
        extracted: fields,
        analysis: {
          analyzedAt: new Date().toISOString(),
          topics: fields.keywords,
          domains: [],
        },
      };

      const stageResult: UploadStageResult<ResourceMetadata> = {
        stage: UploadPipelineStage.AI_ANALYSIS,
        success: true,
        data: resourceMetadata,
        errors: [],
        warnings: ["AI analysis stub — no model configured"],
        durationMs: Date.now() - start,
        skipped: true,
        skipReason: "AI analysis not yet implemented",
      };

      return { success: true, data: stageResult };
    },
  };
}

export const analysisService = createAnalysisService();
