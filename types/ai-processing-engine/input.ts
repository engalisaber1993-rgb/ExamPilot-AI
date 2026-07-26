/**
 * AI Processing Engine — input types for learning resource processing.
 */

import type { UploadLearningResource } from "@/types/upload-center";
import type { ParsedUploadDocument } from "@/types/upload-center";

/** Raw text content for AI processing when parsed document is unavailable. */
export type AiProcessingContent = {
  title: string;
  rawText: string;
  sections?: AiProcessingSection[];
  pageCount?: number;
  languageHint?: string;
};

export type AiProcessingSection = {
  id: string;
  title: string;
  content: string;
  level: number;
  children: AiProcessingSection[];
};

/**
 * Canonical input envelope for the AI Processing Engine.
 * Accepts a learning resource plus optional parsed content.
 */
export type AiProcessingInput = {
  /** Source learning resource identifier. */
  resourceId: string;
  /** Upload identifier when sourced from upload center. */
  uploadId?: string;
  /** Learning resource envelope from upload pipeline. */
  learningResource: UploadLearningResource;
  /** Parsed document content when available. */
  parsedDocument?: ParsedUploadDocument;
  /** Fallback content when parsed document is not available. */
  content?: AiProcessingContent;
  /** Target locales for translation stage. */
  targetLocales?: string[];
  /** Content version for reprocessing. */
  contentVersion?: number;
};
