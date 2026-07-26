/**
 * Universal Upload Center — flashcard service.
 * Generates flashcards from content (interface only).
 */

import type {
  IFlashcardService,
  FlashcardRef,
  ParsedUploadDocument,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

export function createFlashcardService(): IFlashcardService {
  return {
    async generate(
      context: UploadPipelineContext,
      _parsed: ParsedUploadDocument
    ): Promise<UploadServiceResult<UploadStageResult<FlashcardRef>>> {
      const start = Date.now();

      const ref: FlashcardRef = {
        flashcardIds: [],
        count: 0,
        generatedAt: new Date().toISOString(),
      };

      const stageResult: UploadStageResult<FlashcardRef> = {
        stage: UploadPipelineStage.FLASHCARDS,
        success: true,
        data: ref,
        errors: [],
        warnings: ["Flashcard generation stub — generator not yet implemented"],
        durationMs: Date.now() - start,
        skipped: true,
        skipReason: "Flashcard generator not yet implemented",
      };

      void context;
      return { success: true, data: stageResult };
    },
  };
}

export const flashcardService = createFlashcardService();
