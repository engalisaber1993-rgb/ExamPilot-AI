/**
 * Universal Upload Center — question extraction service.
 * Extracts assessment items from content (interface only).
 */

import type {
  IQuestionExtractionService,
  ParsedUploadDocument,
  QuestionExtractionRef,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

export function createQuestionExtractionService(): IQuestionExtractionService {
  return {
    async extract(
      context: UploadPipelineContext,
      _parsed: ParsedUploadDocument
    ): Promise<UploadServiceResult<UploadStageResult<QuestionExtractionRef>>> {
      const start = Date.now();

      const ref: QuestionExtractionRef = {
        questionIds: [],
        count: 0,
        extractedAt: new Date().toISOString(),
      };

      const stageResult: UploadStageResult<QuestionExtractionRef> = {
        stage: UploadPipelineStage.QUESTION_EXTRACTION,
        success: true,
        data: ref,
        errors: [],
        warnings: ["Question extraction stub — extractor not yet implemented"],
        durationMs: Date.now() - start,
        skipped: true,
        skipReason: "Question extractor not yet implemented",
      };

      void context;
      return { success: true, data: stageResult };
    },
  };
}

export const questionExtractionService = createQuestionExtractionService();
