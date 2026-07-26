/**
 * Universal Upload Center — study plan generation stage.
 * Interface stub — generates study plans from analyzed content.
 */

import type {
  IStudyPlanService,
  ParsedUploadDocument,
  StudyPlanRef,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

export function createStudyPlanService(): IStudyPlanService {
  return {
    async generate(
      context: UploadPipelineContext,
      _parsed: ParsedUploadDocument
    ): Promise<UploadServiceResult<UploadStageResult<StudyPlanRef>>> {
      const start = Date.now();

      const ref: StudyPlanRef = {
        studyPlanIds: [],
        count: 0,
        generatedAt: new Date().toISOString(),
      };

      const stageResult: UploadStageResult<StudyPlanRef> = {
        stage: UploadPipelineStage.STUDY_PLAN,
        success: true,
        data: ref,
        errors: [],
        warnings: ["Study plan generation stub — generator not yet implemented"],
        durationMs: Date.now() - start,
        skipped: true,
        skipReason: "Study plan generator not yet implemented",
      };

      void context;
      return { success: true, data: stageResult };
    },
  };
}

export const studyPlanService = createStudyPlanService();
