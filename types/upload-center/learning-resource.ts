/**
 * Universal Upload Center — learning resource created from an upload.
 * Each uploaded file produces one Learning Resource through the pipeline.
 */

import type {
  ProcessingStatus,
  ResourceDifficulty,
  ResourceStatus,
  ResourceTier,
  ResourceVisibility,
} from "./enums";
import type { ResourceMetadata } from "./metadata";

/** Reference to a derived artifact produced by a pipeline stage. */
export type DerivedArtifactRef = {
  stage: string;
  artifactType: string;
  artifactId: string;
  createdAt: string;
};

/**
 * Canonical learning resource descriptor.
 * Every uploaded file becomes a Learning Resource with this envelope.
 */
export type LearningResourceDescriptor = {
  /** Display title. */
  title: string;
  /** Human-readable description. */
  description?: string;
  /** Primary content language (ISO 639-1). */
  language: string;
  /** Original document language before translation. */
  originalLanguage: string;
  /** Content author or attribution. */
  author?: string;
  /** Source reference (URL, citation, org name). */
  source?: string;
  /** Searchable tags. */
  tags: string[];
  /** Extracted or assigned keywords for search indexing. */
  keywords: string[];
  /** Content difficulty level. */
  difficulty?: ResourceDifficulty;
  /** Estimated study time in minutes. */
  estimatedStudyTimeMinutes?: number;
  /** Certification / program identifier. */
  certification: string;
  /** Certification / program display name. */
  certificationName: string;
  /** Associated course identifier. */
  courseId?: string;
  /** Associated course display name. */
  courseName?: string;
  /** Publishing visibility tier. */
  visibility: ResourceVisibility;
  /** Resource lifecycle status. */
  status: ResourceStatus;
  /** Quality score (0–100) assigned after processing. */
  qualityScore?: number;
  /** Pipeline processing status. */
  processingStatus: ProcessingStatus;
  /** Semantic version of the resource content. */
  resourceVersion: number;
};

/** Learning resource envelope created by the upload pipeline. */
export type UploadLearningResource = {
  /** Unique resource identifier (UUID). */
  id: string;
  /** Parent upload identifier. */
  uploadId: string;
  /** Full canonical descriptor. */
  descriptor: LearningResourceDescriptor;
  /** Full metadata envelope (upload + processing metadata). */
  metadata: ResourceMetadata;
  /** Resource tier (mirrors descriptor.visibility, denormalized for queries). */
  tier: ResourceTier;
  /** Processing status (mirrors descriptor.processingStatus). */
  status: ProcessingStatus;
  /** Parsed content reference (storage key or inline ref). */
  parsedContentRef?: string;
  /** Knowledge graph reference ID. */
  knowledgeGraphId?: string;
  /** IDs of extracted questions. */
  questionIds: string[];
  /** IDs of generated summaries. */
  summaryIds: string[];
  /** IDs of generated flashcards. */
  flashcardIds: string[];
  /** IDs of generated mock exams. */
  mockExamIds: string[];
  /** IDs of generated study plans. */
  studyPlanIds: string[];
  /** Translation locale → resource ID mapping. */
  translationIds: Record<string, string>;
  /** Published resource ID after publishing stage. */
  publishedResourceId?: string;
  /** All derived artifacts for audit and replay. */
  derivedArtifacts: DerivedArtifactRef[];
  version: number;
  createdAt: string;
  updatedAt: string;
};
