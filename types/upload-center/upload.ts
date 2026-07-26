/**
 * Universal Upload Center — upload request and response types.
 */

import type { ResourceTier, UploadFormat } from "./enums";
import type { UploadMetadata } from "./metadata";
import type { UploadLearningResource } from "./learning-resource";

/** Raw upload payload — bytes, stream reference, or pre-staged storage key. */
export type UploadPayload = {
  /** File bytes (for direct upload). */
  buffer?: ArrayBuffer | Buffer;
  /** Pre-staged storage key (for resumable/chunked uploads). */
  storageKey?: string;
  /** Base64-encoded content (for small files). */
  base64?: string;
};

/** Request to initiate an upload. */
export type UploadRequest = {
  /** Original filename. */
  filename: string;
  /** Declared or detected MIME type. */
  mimeType: string;
  /** File size in bytes. */
  sizeBytes: number;
  /** Optional format override (auto-detected from MIME if omitted). */
  format?: UploadFormat;
  /** Resource tier. */
  tier: ResourceTier;
  /** Generic program identifier. */
  programId: string;
  /** Human-readable program name. */
  programName: string;
  /** Content language (ISO 639-1). */
  language?: string;
  /** Uploader user ID. */
  uploaderId: string;
  /** Optional organization scope. */
  organizationId?: string;
  /** Searchable tags. */
  tags?: string[];
  /** Idempotency key for deduplication. */
  idempotencyKey?: string;
  /** File content or reference. */
  payload: UploadPayload;
  /** Extensible custom fields. */
  customFields?: Record<string, unknown>;
};

/** Result of a successful upload initiation. */
export type UploadInitResult = {
  uploadId: string;
  metadata: UploadMetadata;
  /** Storage key where file was persisted. */
  storageKey: string;
  /** Checksum of uploaded content. */
  checksum: string;
};

/** Chunk upload for large files (resumable upload support). */
export type UploadChunkRequest = {
  uploadId: string;
  chunkIndex: number;
  totalChunks: number;
  chunkChecksum: string;
  payload: UploadPayload;
};

/** Upload listing query with cursor pagination for scale. */
export type UploadListQuery = {
  uploaderId?: string;
  organizationId?: string;
  programId?: string;
  tier?: ResourceTier;
  status?: string;
  /** Cursor for pagination (opaque token). */
  cursor?: string;
  limit?: number;
};

/** Paginated upload list response. */
export type UploadListResult = {
  items: UploadMetadata[];
  nextCursor?: string;
  totalCount?: number;
};

/** Full upload record with associated learning resource. */
export type UploadRecord = {
  metadata: UploadMetadata;
  learningResource?: UploadLearningResource;
};
