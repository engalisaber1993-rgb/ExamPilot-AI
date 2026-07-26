/**
 * Universal Upload Center — parser service.
 * Extracts structured content from uploaded files (interface only).
 */

import type {
  IParserService,
  ParsedUploadDocument,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";
import { SUPPORTED_FORMATS } from "./utils/upload.utils";

export function createParserService(): IParserService {
  return {
    canParse(_mimeType: string, format: string): boolean {
      return SUPPORTED_FORMATS.has(format);
    },

    async parse(
      context: UploadPipelineContext
    ): Promise<UploadServiceResult<UploadStageResult<ParsedUploadDocument>>> {
      const start = Date.now();
      const { uploadId, metadata } = context;

      // Interface stub — format-specific parsers plug in here
      const parsed: ParsedUploadDocument = {
        uploadId,
        title: metadata.originalFilename.replace(/\.[^.]+$/, ""),
        sections: [
          {
            id: `${uploadId}-sec-0`,
            title: "Content",
            content: `[Parser stub — ${metadata.format} content will be extracted here]`,
            level: 1,
            children: [],
          },
        ],
        rawText: `[Parser stub for ${metadata.format}]`,
        parsedAt: new Date().toISOString(),
      };

      const stageResult: UploadStageResult<ParsedUploadDocument> = {
        stage: UploadPipelineStage.PARSER,
        success: true,
        data: parsed,
        errors: [],
        warnings: ["Parser stub — format-specific parser not yet implemented"],
        durationMs: Date.now() - start,
      };

      return { success: true, data: stageResult };
    },
  };
}

export const parserService = createParserService();
