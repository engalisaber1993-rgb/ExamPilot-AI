/**
 * Universal Content Engine — metadata for imported and transformed content.
 */

import type {
  ContentSource,
  ContentVisibility,
  EducationContext,
  ImportStatus,
} from "./enums";

/** Descriptive and provenance metadata attached to every import. */
export type ContentMetadata = {
  id: string;
  title: string;
  description?: string;
  source: ContentSource;
  sourceUri?: string;
  originalFilename?: string;
  mimeType?: string;
  language: string;
  visibility: ContentVisibility;
  educationContext: EducationContext;
  /** Generic program identifier — never hardcoded to a specific cert */
  programId: string;
  programName: string;
  authorId?: string;
  organizationId?: string;
  tags: string[];
  status: ImportStatus;
  importedAt: string;
  processedAt?: string;
  publishedAt?: string;
  /** Extensible key-value store for source-specific attributes */
  customFields?: Record<string, unknown>;
};
