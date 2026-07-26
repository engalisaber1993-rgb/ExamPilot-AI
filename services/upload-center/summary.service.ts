/**
 * Universal Upload Center — summary service.
 * Generates summaries from content (interface only).
 */

import type {
  ISummaryService,
  ParsedUploadDocument,
  SummaryRef,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

export function createSummaryService(): ISummaryService {
  return {
    async generate(
      context: UploadPipelineContext,
      _parsed: ParsedUploadDocument
    ): Promise<UploadServiceResult<UploadStageResult<SummaryRef>>> {
      const start = Date.now();

      const ref: SummaryRef = {
        summaryIds: [],
        count: 0,
        generatedAt: new Date().toISOString(),
      };

      const stageResult: UploadStageResult<SummaryRef> = {
        stage: UploadPipelineStage.SUMMARY,
        success: true,
        data: ref,
        errors: [],
        warnings: ["Summary generation stub — generator not yet implemented"],
        durationMs: Date.now() - start,
        skipped: true,
        skipReason: "Summary generator not yet implemented",
      };

      void context;
      return { success: true, data: stageResult };
    },
  };
}

export const summaryService = createSummaryService();
