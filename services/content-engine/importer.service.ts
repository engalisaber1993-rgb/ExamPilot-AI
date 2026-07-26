/**
 * Universal Content Engine — import stage.
 * Normalizes raw input from any source into an ImportedDocument.
 */

import type {
  ContentImportRequest,
  ImportedDocument,
  StageResult,
} from "@/types/content";
import { PipelineStage } from "@/types/content";

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function computeChecksum(content: string): string {
  let hash = 0;
  for (let i = 0; i < content.length; i++) {
    hash = (hash << 5) - hash + content.charCodeAt(i);
    hash |= 0;
  }
  return `chk-${Math.abs(hash).toString(16)}`;
}

function normalizePayload(payload: unknown): string {
  if (typeof payload === "string") return payload;
  if (payload instanceof ArrayBuffer) {
    return new TextDecoder().decode(payload);
  }
  if (payload && typeof payload === "object" && "text" in payload) {
    return String((payload as { text: unknown }).text);
  }
  return JSON.stringify(payload ?? "");
}

export const importerService = {
  /**
   * Import raw content from any supported source format.
   * Does not parse structure — only normalizes into ImportedDocument.
   */
  async import(request: ContentImportRequest): Promise<StageResult<ImportedDocument>> {
    const start = Date.now();
    const errors: StageResult["errors"] = [];

    if (!request.programId?.trim()) {
      errors.push({
        code: "MISSING_PROGRAM_ID",
        message: "programId is required for certification-agnostic content routing",
        stage: PipelineStage.IMPORT,
        recoverable: false,
      });
    }

    if (request.payload == null) {
      errors.push({
        code: "EMPTY_PAYLOAD",
        message: "Import payload cannot be empty",
        stage: PipelineStage.IMPORT,
        recoverable: false,
      });
    }

    if (errors.length > 0) {
      return {
        stage: PipelineStage.IMPORT,
        success: false,
        errors,
        warnings: [],
        durationMs: Date.now() - start,
      };
    }

    const rawContent = normalizePayload(request.payload);
    const document: ImportedDocument = {
      id: generateId("import"),
      request,
      rawContent,
      checksum: computeChecksum(rawContent),
      importedAt: new Date().toISOString(),
    };

    return {
      stage: PipelineStage.IMPORT,
      success: true,
      data: document,
      errors: [],
      warnings: rawContent.length === 0 ? ["Imported content is empty"] : [],
      durationMs: Date.now() - start,
    };
  },
} as const;
