/**
 * Universal Upload Center — translation service.
 * Translates content to target locales (interface only).
 */

import type {
  ITranslationService,
  TranslationRef,
  UploadLearningResource,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

export function createTranslationService(): ITranslationService {
  return {
    async translate(
      context: UploadPipelineContext,
      _resource: UploadLearningResource,
      targetLocales: string[]
    ): Promise<UploadServiceResult<UploadStageResult<TranslationRef[]>>> {
      const start = Date.now();

      const refs: TranslationRef[] = targetLocales.map((locale) => ({
        locale,
        resourceId: `tr_${context.uploadId}_${locale}`,
        translatedAt: new Date().toISOString(),
      }));

      const stageResult: UploadStageResult<TranslationRef[]> = {
        stage: UploadPipelineStage.TRANSLATION,
        success: true,
        data: refs,
        errors: [],
        warnings:
          targetLocales.length === 0
            ? ["No target locales specified — translation skipped"]
            : ["Translation stub — translator not yet implemented"],
        durationMs: Date.now() - start,
        skipped: targetLocales.length === 0,
        skipReason:
          targetLocales.length === 0
            ? "No target locales specified"
            : "Translation service not yet implemented",
      };

      return { success: true, data: stageResult };
    },
  };
}

export const translationService = createTranslationService();
