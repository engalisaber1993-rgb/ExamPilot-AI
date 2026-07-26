/**
 * Universal Upload Center — metadata extraction service.
 * Derives structured resource metadata from parsed document content.
 */

import type {
  ExtractedMetadata,
  IMetadataExtractionService,
  MetadataExtractionRef,
  ParsedUploadDocument,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

function estimateStudyTimeMinutes(wordCount: number): number {
  const wordsPerMinute = 200;
  return Math.max(5, Math.ceil(wordCount / wordsPerMinute));
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

export function createMetadataExtractionService(): IMetadataExtractionService {
  return {
    async extract(
      context: UploadPipelineContext,
      parsed: ParsedUploadDocument
    ): Promise<UploadServiceResult<UploadStageResult<MetadataExtractionRef>>> {
      const start = Date.now();
      const { metadata } = context;
      const wordCount = countWords(parsed.rawText);

      const extracted: ExtractedMetadata = {
        title: parsed.title,
        description: `Extracted from ${metadata.originalFilename}`,
        language: metadata.language,
        originalLanguage: metadata.language,
        author: metadata.customFields?.author as string | undefined,
        source: metadata.customFields?.source as string | undefined,
        tags: metadata.tags,
        keywords: metadata.tags,
        estimatedStudyTimeMinutes: estimateStudyTimeMinutes(wordCount),
        certification: metadata.programId,
        certificationName: metadata.programName,
        courseId: metadata.customFields?.courseId as string | undefined,
        courseName: metadata.customFields?.courseName as string | undefined,
        pageCount: parsed.pageCount,
        wordCount,
        extractedAt: new Date().toISOString(),
      };

      const ref: MetadataExtractionRef = {
        extracted,
        extractedAt: extracted.extractedAt,
      };

      const stageResult: UploadStageResult<MetadataExtractionRef> = {
        stage: UploadPipelineStage.METADATA_EXTRACTION,
        success: true,
        data: ref,
        errors: [],
        warnings: [],
        durationMs: Date.now() - start,
      };

      return { success: true, data: stageResult };
    },
  };
}

export const metadataExtractionService = createMetadataExtractionService();
