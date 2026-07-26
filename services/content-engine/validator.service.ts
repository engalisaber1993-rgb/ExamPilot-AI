/**
 * Universal Content Engine — validation stage.
 * Validates import requests and imported documents before parsing.
 */

import type {
  ContentImportRequest,
  ImportedDocument,
  StageResult,
} from "@/types/content";
import { ContentSource, PipelineStage } from "@/types/content";

const SUPPORTED_SOURCES = new Set<string>(Object.values(ContentSource));

const MAX_CONTENT_LENGTH = 10_000_000;

export const validatorService = {
  /** Validate an import request before processing begins. */
  validateRequest(request: ContentImportRequest): StageResult<void> {
    const start = Date.now();
    const errors: StageResult["errors"] = [];
    const warnings: string[] = [];

    if (!SUPPORTED_SOURCES.has(request.source)) {
      errors.push({
        code: "UNSUPPORTED_SOURCE",
        message: `Source format "${request.source}" is not supported`,
        stage: PipelineStage.VALIDATE,
        recoverable: false,
      });
    }

    if (!request.programId?.trim()) {
      errors.push({
        code: "MISSING_PROGRAM_ID",
        message: "programId is required",
        stage: PipelineStage.VALIDATE,
        recoverable: false,
      });
    }

    if (!request.programName?.trim()) {
      errors.push({
        code: "MISSING_PROGRAM_NAME",
        message: "programName is required",
        stage: PipelineStage.VALIDATE,
        recoverable: false,
      });
    }

    if (request.payload == null) {
      errors.push({
        code: "EMPTY_PAYLOAD",
        message: "Payload is required",
        stage: PipelineStage.VALIDATE,
        recoverable: false,
      });
    }

    if (
      request.source === ContentSource.URL &&
      typeof request.payload === "string" &&
      !request.payload.startsWith("http")
    ) {
      warnings.push("URL source payload does not appear to be a valid URL");
    }

    return {
      stage: PipelineStage.VALIDATE,
      success: errors.length === 0,
      errors,
      warnings,
      durationMs: Date.now() - start,
    };
  },

  /** Validate an imported document before parsing. */
  validateDocument(document: ImportedDocument): StageResult<void> {
    const start = Date.now();
    const errors: StageResult["errors"] = [];
    const warnings: string[] = [];

    if (!document.id) {
      errors.push({
        code: "MISSING_DOCUMENT_ID",
        message: "Imported document must have an id",
        stage: PipelineStage.VALIDATE,
        recoverable: false,
      });
    }

    if (document.rawContent.length > MAX_CONTENT_LENGTH) {
      errors.push({
        code: "CONTENT_TOO_LARGE",
        message: `Content exceeds maximum length of ${MAX_CONTENT_LENGTH} characters`,
        stage: PipelineStage.VALIDATE,
        recoverable: false,
      });
    }

    if (document.rawContent.trim().length === 0) {
      warnings.push("Document content is empty — extraction may produce no entities");
    }

    const requestValidation = this.validateRequest(document.request);
    errors.push(...requestValidation.errors);
    warnings.push(...requestValidation.warnings);

    return {
      stage: PipelineStage.VALIDATE,
      success: errors.length === 0,
      errors,
      warnings,
      durationMs: Date.now() - start,
    };
  },
} as const;
