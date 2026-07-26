/**
 * Universal Upload Center — feature module constants.
 * No UI components — backend/service layer only.
 */

import {
  UploadFormat,
  UploadMimeType,
  ResourceTier,
  ResourceVisibility,
  ResourceStatus,
  ResourceDifficulty,
  ProcessingStatus,
  UploadPipelineStage,
  UPLOAD_PIPELINE_ORDER,
} from "@/types/upload-center";

/** Human-readable labels for supported upload formats. */
export const UPLOAD_FORMAT_LABELS: Record<string, string> = {
  [UploadFormat.PDF]: "PDF Document",
  [UploadFormat.DOCX]: "Word Document",
  [UploadFormat.PPTX]: "PowerPoint Presentation",
  [UploadFormat.XLSX]: "Excel Spreadsheet",
  [UploadFormat.CSV]: "CSV Spreadsheet",
  [UploadFormat.TXT]: "Plain Text",
  [UploadFormat.MD]: "Markdown",
  [UploadFormat.MARKDOWN]: "Markdown",
  [UploadFormat.PNG]: "PNG Image",
  [UploadFormat.JPG]: "JPEG Image",
  [UploadFormat.JPEG]: "JPEG Image",
};

/** Accepted MIME types for file input validation. */
export const ACCEPTED_MIME_TYPES = Object.values(UploadMimeType);

/** Resource tier / visibility labels. */
export const RESOURCE_TIER_LABELS: Record<string, string> = {
  [ResourceTier.PRIVATE]: "Private",
  [ResourceTier.COMMUNITY]: "Community",
  [ResourceTier.OFFICIAL]: "Official",
  [ResourceTier.VERIFIED]: "Verified",
};

export const RESOURCE_VISIBILITY_LABELS: Record<string, string> = {
  [ResourceVisibility.PRIVATE]: "Private",
  [ResourceVisibility.COMMUNITY]: "Community",
  [ResourceVisibility.OFFICIAL]: "Official",
  [ResourceVisibility.VERIFIED]: "Verified",
};

/** Resource lifecycle status labels. */
export const RESOURCE_STATUS_LABELS: Record<string, string> = {
  [ResourceStatus.DRAFT]: "Draft",
  [ResourceStatus.PROCESSING]: "Processing",
  [ResourceStatus.READY]: "Ready",
  [ResourceStatus.PUBLISHED]: "Published",
  [ResourceStatus.ARCHIVED]: "Archived",
  [ResourceStatus.REJECTED]: "Rejected",
};

/** Difficulty level labels. */
export const RESOURCE_DIFFICULTY_LABELS: Record<string, string> = {
  [ResourceDifficulty.BEGINNER]: "Beginner",
  [ResourceDifficulty.INTERMEDIATE]: "Intermediate",
  [ResourceDifficulty.ADVANCED]: "Advanced",
  [ResourceDifficulty.EXPERT]: "Expert",
};

/** Processing status labels. */
export const PROCESSING_STATUS_LABELS: Record<string, string> = {
  [ProcessingStatus.QUEUED]: "Queued",
  [ProcessingStatus.PROCESSING]: "Processing",
  [ProcessingStatus.COMPLETED]: "Completed",
  [ProcessingStatus.FAILED]: "Failed",
  [ProcessingStatus.NEEDS_REVIEW]: "Needs Review",
};

/** Pipeline stage labels for monitoring UI (future). */
export const PIPELINE_STAGE_LABELS: Record<string, string> = {
  [UploadPipelineStage.UPLOAD]: "Upload",
  [UploadPipelineStage.VALIDATION]: "Validation",
  [UploadPipelineStage.VIRUS_SCAN]: "Virus Scan",
  [UploadPipelineStage.OCR]: "OCR",
  [UploadPipelineStage.PARSER]: "Parser",
  [UploadPipelineStage.METADATA_EXTRACTION]: "Metadata Extraction",
  [UploadPipelineStage.AI_ANALYSIS]: "AI Analysis",
  [UploadPipelineStage.KNOWLEDGE_GRAPH]: "Knowledge Graph",
  [UploadPipelineStage.QUESTION_EXTRACTION]: "Question Extraction",
  [UploadPipelineStage.SUMMARY]: "Summary Generation",
  [UploadPipelineStage.FLASHCARDS]: "Flashcard Generation",
  [UploadPipelineStage.MOCK_EXAM]: "Mock Exam Generation",
  [UploadPipelineStage.STUDY_PLAN]: "Study Plan",
  [UploadPipelineStage.TRANSLATION]: "Translation",
  [UploadPipelineStage.PUBLISHING]: "Publishing",
};

/** Module identifier for routing and telemetry. */
export const UPLOAD_CENTER_MODULE = "upload-center" as const;

/** Re-export pipeline order for feature consumers. */
export { UPLOAD_PIPELINE_ORDER };
