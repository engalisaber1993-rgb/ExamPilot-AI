/**
 * Universal Upload Center — metadata system for uploads and learning resources.
 * Designed for extensibility and horizontal scaling (partition keys, indexing hints).
 */

import type {
  ProcessingStatus,
  ResourceTier,
  UploadFormat,
  UploadPipelineStage,
  VirusScanVerdict,
} from "./enums";

/** Core metadata attached to every uploaded resource. */
export type UploadMetadata = {
  /** Unique upload identifier (UUID). */
  id: string;
  /** Idempotency key for deduplication at scale. */
  idempotencyKey?: string;
  /** Partition key for sharding (e.g. orgId, userId hash). */
  partitionKey: string;
  /** Original filename as provided by uploader. */
  originalFilename: string;
  /** Detected or declared format. */
  format: UploadFormat;
  /** MIME type of the uploaded file. */
  mimeType: string;
  /** File size in bytes. */
  sizeBytes: number;
  /** SHA-256 checksum for integrity verification. */
  checksum: string;
  /** Storage backend key (S3, GCS, blob path). */
  storageKey: string;
  /** Optional public or signed URL. */
  storageUrl?: string;
  /** Resource ownership and trust tier. */
  tier: ResourceTier;
  /** Generic program identifier — never hardcoded to a specific certification. */
  programId: string;
  /** Human-readable program name. */
  programName: string;
  /** Content language (ISO 639-1). */
  language: string;
  /** Uploader user ID. */
  uploaderId: string;
  /** Optional organization scope. */
  organizationId?: string;
  /** Searchable tags. */
  tags: string[];
  /** Current processing status. */
  status: ProcessingStatus;
  /** Current or last completed pipeline stage. */
  currentStage?: UploadPipelineStage;
  /** Timestamps (ISO 8601). */
  uploadedAt: string;
  processingStartedAt?: string;
  processingCompletedAt?: string;
  /** Extensible key-value store for source-specific attributes. */
  customFields?: Record<string, unknown>;
};

/** Virus scan metadata from external scanner interface. */
export type VirusScanMetadata = {
  verdict: VirusScanVerdict;
  scannerId: string;
  scannerVersion?: string;
  scannedAt: string;
  threatName?: string;
  details?: Record<string, unknown>;
};

/** OCR metadata (future stage). */
export type OcrMetadata = {
  enabled: boolean;
  provider?: string;
  pageCount?: number;
  confidence?: number;
  processedAt?: string;
  language?: string;
};

/** AI analysis metadata (interface placeholder — no AI implementation). */
export type AnalysisMetadata = {
  modelId?: string;
  modelVersion?: string;
  tokenCount?: number;
  analyzedAt?: string;
  confidence?: number;
  topics?: string[];
  domains?: string[];
};

/** Publishing metadata after final stage. */
export type PublishingMetadata = {
  publishedResourceId?: string;
  publishedAt?: string;
  visibility: ResourceTier;
  slug?: string;
  version: number;
};

/** Extracted metadata from parser output (metadata extraction stage). */
export type ExtractedMetadata = {
  title: string;
  description?: string;
  language: string;
  originalLanguage: string;
  author?: string;
  source?: string;
  tags: string[];
  keywords: string[];
  difficulty?: import("./enums").ResourceDifficulty;
  estimatedStudyTimeMinutes?: number;
  certification: string;
  certificationName: string;
  courseId?: string;
  courseName?: string;
  pageCount?: number;
  wordCount?: number;
  extractedAt: string;
};

/** Aggregated metadata envelope for a learning resource derived from upload. */
export type ResourceMetadata = UploadMetadata & {
  title: string;
  description?: string;
  originalLanguage?: string;
  author?: string;
  source?: string;
  keywords?: string[];
  difficulty?: import("./enums").ResourceDifficulty;
  estimatedStudyTimeMinutes?: number;
  courseId?: string;
  courseName?: string;
  resourceStatus?: import("./enums").ResourceStatus;
  qualityScore?: number;
  resourceVersion?: number;
  extracted?: ExtractedMetadata;
  virusScan?: VirusScanMetadata;
  ocr?: OcrMetadata;
  analysis?: AnalysisMetadata;
  publishing?: PublishingMetadata;
  /** Index hints for search engines and knowledge graph. */
  indexFields?: Record<string, string | number | boolean>;
};
