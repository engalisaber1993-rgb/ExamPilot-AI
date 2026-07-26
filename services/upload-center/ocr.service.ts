/**
 * Universal Upload Center — OCR interface.
 * Integration point for external OCR providers (Tesseract, Azure, Google Vision, etc.).
 */

import type {
  IOcrService,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadFormat, UploadPipelineStage } from "@/types/upload-center";
import { validationService } from "./validation.service";

const IMAGE_FORMATS = new Set<string>([
  UploadFormat.PNG,
  UploadFormat.JPG,
  UploadFormat.JPEG,
]);

export function createOcrService(): IOcrService {
  return {
    shouldSkip(context: UploadPipelineContext): boolean {
      return validationService.shouldSkipOcr(context.metadata);
    },

    async process(
      context: UploadPipelineContext
    ): Promise<
      UploadServiceResult<
        UploadStageResult<{ pageCount?: number; confidence?: number }>
      >
    > {
      const start = Date.now();

      if (this.shouldSkip(context)) {
        const stageResult: UploadStageResult<{
          pageCount?: number;
          confidence?: number;
        }> = {
          stage: UploadPipelineStage.OCR,
          success: true,
          errors: [],
          warnings: ["OCR skipped for text-based format"],
          durationMs: Date.now() - start,
          skipped: true,
          skipReason: "Text format — OCR not required",
        };
        return { success: true, data: stageResult };
      }

      const isImage = IMAGE_FORMATS.has(context.metadata.format);

      const stageResult: UploadStageResult<{
        pageCount?: number;
        confidence?: number;
      }> = {
        stage: UploadPipelineStage.OCR,
        success: true,
        data: isImage ? { pageCount: 1 } : { pageCount: 0 },
        errors: [],
        warnings: ["OCR stub — external OCR provider not configured"],
        durationMs: Date.now() - start,
        skipped: true,
        skipReason: "External OCR provider not configured",
      };

      return { success: true, data: stageResult };
    },
  };
}

export const ocrService = createOcrService();
