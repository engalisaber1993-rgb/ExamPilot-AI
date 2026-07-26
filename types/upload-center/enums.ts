/**
 * Universal Upload Center — enumerated domain values.
 * Uses const objects (not TS enum) for tree-shaking and string-literal inference.
 */

/** Supported upload file formats. */
export const UploadFormat = {
  PDF: "pdf",
  DOCX: "docx",
  PPTX: "pptx",
  XLSX: "xlsx",
  CSV: "csv",
  TXT: "txt",
  MD: "md",
  MARKDOWN: "markdown",
  PNG: "png",
  JPG: "jpg",
  JPEG: "jpeg",
} as const;

export type UploadFormat = (typeof UploadFormat)[keyof typeof UploadFormat];

/** MIME type mapping for supported formats. */
export const UploadMimeType = {
  PDF: "application/pdf",
  DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  PPTX: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  TXT: "text/plain",
  MARKDOWN: "text/markdown",
  PNG: "image/png",
  JPG: "image/jpeg",
  JPEG: "image/jpeg",
  CSV: "text/csv",
  XLSX: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
} as const;

/** Resource ownership and trust tier. */
export const ResourceTier = {
  PRIVATE: "private",
  COMMUNITY: "community",
  OFFICIAL: "official",
  VERIFIED: "verified",
} as const;

export type ResourceTier = (typeof ResourceTier)[keyof typeof ResourceTier];

/** Resource visibility — mirrors tier values for publishing controls. */
export const ResourceVisibility = ResourceTier;
export type ResourceVisibility =
  (typeof ResourceVisibility)[keyof typeof ResourceVisibility];

/** Learning resource lifecycle status (distinct from processing status). */
export const ResourceStatus = {
  DRAFT: "draft",
  PROCESSING: "processing",
  READY: "ready",
  PUBLISHED: "published",
  ARCHIVED: "archived",
  REJECTED: "rejected",
} as const;

export type ResourceStatus =
  (typeof ResourceStatus)[keyof typeof ResourceStatus];

/** Content difficulty level for learning resources. */
export const ResourceDifficulty = {
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
  EXPERT: "expert",
} as const;

export type ResourceDifficulty =
  (typeof ResourceDifficulty)[keyof typeof ResourceDifficulty];

/** Processing lifecycle status for uploaded resources. */
export const ProcessingStatus = {
  QUEUED: "queued",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  NEEDS_REVIEW: "needs_review",
} as const;

export type ProcessingStatus =
  (typeof ProcessingStatus)[keyof typeof ProcessingStatus];

/** Upload pipeline stage identifiers. */
export const UploadPipelineStage = {
  UPLOAD: "upload",
  VALIDATION: "validation",
  VIRUS_SCAN: "virus_scan",
  OCR: "ocr",
  PARSER: "parser",
  METADATA_EXTRACTION: "metadata_extraction",
  AI_ANALYSIS: "ai_analysis",
  KNOWLEDGE_GRAPH: "knowledge_graph",
  QUESTION_EXTRACTION: "question_extraction",
  SUMMARY: "summary",
  FLASHCARDS: "flashcards",
  MOCK_EXAM: "mock_exam",
  STUDY_PLAN: "study_plan",
  TRANSLATION: "translation",
  PUBLISHING: "publishing",
} as const;

export type UploadPipelineStage =
  (typeof UploadPipelineStage)[keyof typeof UploadPipelineStage];

/** Ordered pipeline stages for default execution. */
export const UPLOAD_PIPELINE_ORDER: readonly UploadPipelineStage[] = [
  UploadPipelineStage.UPLOAD,
  UploadPipelineStage.VALIDATION,
  UploadPipelineStage.VIRUS_SCAN,
  UploadPipelineStage.OCR,
  UploadPipelineStage.PARSER,
  UploadPipelineStage.METADATA_EXTRACTION,
  UploadPipelineStage.AI_ANALYSIS,
  UploadPipelineStage.KNOWLEDGE_GRAPH,
  UploadPipelineStage.QUESTION_EXTRACTION,
  UploadPipelineStage.SUMMARY,
  UploadPipelineStage.FLASHCARDS,
  UploadPipelineStage.MOCK_EXAM,
  UploadPipelineStage.STUDY_PLAN,
  UploadPipelineStage.TRANSLATION,
  UploadPipelineStage.PUBLISHING,
] as const;

/** Worker job priority levels for queue scheduling. */
export const JobPriority = {
  LOW: "low",
  NORMAL: "normal",
  HIGH: "high",
  CRITICAL: "critical",
} as const;

export type JobPriority = (typeof JobPriority)[keyof typeof JobPriority];

/** Virus scan verdict from external scanner. */
export const VirusScanVerdict = {
  CLEAN: "clean",
  INFECTED: "infected",
  SUSPICIOUS: "suspicious",
  SKIPPED: "skipped",
  ERROR: "error",
} as const;

export type VirusScanVerdict =
  (typeof VirusScanVerdict)[keyof typeof VirusScanVerdict];
