/**
 * Universal Upload Center — validation stage.
 * Validates upload metadata before pipeline processing.
 */

import type {
  UploadMetadata,
  UploadPipelineContext,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadFormat, UploadPipelineStage } from "@/types/upload-center";
import {
  createStageError,
  MAX_UPLOAD_SIZE_BYTES,
  SUPPORTED_FORMATS,
} from "./utils/upload.utils";

const TEXT_FORMATS = new Set<string>([
  UploadFormat.TXT,
  UploadFormat.MD,
  UploadFormat.MARKDOWN,
  UploadFormat.CSV,
]);

export const validationService = {
  validateMetadata(metadata: UploadMetadata): UploadStageResult<void> {
    const start = Date.now();
    const errors: UploadStageResult["errors"] = [];
    const warnings: string[] = [];

    if (!metadata.programId?.trim()) {
      errors.push(
        createStageError(
          "MISSING_PROGRAM_ID",
          "programId is required",
          UploadPipelineStage.VALIDATION
        )
      );
    }

    if (!metadata.programName?.trim()) {
      errors.push(
        createStageError(
          "MISSING_PROGRAM_NAME",
          "programName is required",
          UploadPipelineStage.VALIDATION
        )
      );
    }

    if (!SUPPORTED_FORMATS.has(metadata.format)) {
      errors.push(
        createStageError(
          "UNSUPPORTED_FORMAT",
          `Format "${metadata.format}" is not supported`,
          UploadPipelineStage.VALIDATION
        )
      );
    }

    if (metadata.sizeBytes <= 0) {
      errors.push(
        createStageError(
          "INVALID_SIZE",
          "File size must be greater than zero",
          UploadPipelineStage.VALIDATION
        )
      );
    }

    if (metadata.sizeBytes > MAX_UPLOAD_SIZE_BYTES) {
      errors.push(
        createStageError(
          "FILE_TOO_LARGE",
          `File exceeds maximum size of ${MAX_UPLOAD_SIZE_BYTES} bytes`,
          UploadPipelineStage.VALIDATION
        )
      );
    }

    if (!metadata.uploaderId?.trim()) {
      errors.push(
        createStageError(
          "MISSING_UPLOADER",
          "uploaderId is required",
          UploadPipelineStage.VALIDATION
        )
      );
    }

    return {
      stage: UploadPipelineStage.VALIDATION,
      success: errors.length === 0,
      errors,
      warnings,
      durationMs: Date.now() - start,
    };
  },

  shouldSkipOcr(metadata: UploadMetadata): boolean {
    return TEXT_FORMATS.has(metadata.format);
  },

  validateContext(context: UploadPipelineContext): UploadStageResult<void> {
    return this.validateMetadata(context.metadata);
  },
} as const;
