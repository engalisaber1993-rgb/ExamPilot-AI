/**
 * Universal Upload Center — mock exam generation stage.
 * Interface stub — generates mock exams from extracted questions.
 */

import type {
  IMockExamService,
  MockExamRef,
  ParsedUploadDocument,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

export function createMockExamService(): IMockExamService {
  return {
    async generate(
      context: UploadPipelineContext,
      _parsed: ParsedUploadDocument
    ): Promise<UploadServiceResult<UploadStageResult<MockExamRef>>> {
      const start = Date.now();

      const ref: MockExamRef = {
        mockExamIds: [],
        count: 0,
        generatedAt: new Date().toISOString(),
      };

      const stageResult: UploadStageResult<MockExamRef> = {
        stage: UploadPipelineStage.MOCK_EXAM,
        success: true,
        data: ref,
        errors: [],
        warnings: ["Mock exam generation stub — generator not yet implemented"],
        durationMs: Date.now() - start,
        skipped: true,
        skipReason: "Mock exam generator not yet implemented",
      };

      void context;
      return { success: true, data: stageResult };
    },
  };
}

export const mockExamService = createMockExamService();
