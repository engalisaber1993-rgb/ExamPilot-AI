/**
 * Universal Upload Center — upload service.
 * Handles file ingestion, validation, and storage.
 */

import type {
  IUploadService,
  UploadInitResult,
  UploadListQuery,
  UploadListResult,
  UploadRecord,
  UploadRequest,
  UploadServiceResult,
} from "@/types/upload-center";
import {
  ProcessingStatus,
  UploadErrorCode,
  UploadPipelineStage,
} from "@/types/upload-center";
import type { IUploadStorage, IUploadStore } from "@/types/upload-center";
import {
  buildStorageKey,
  computePartitionKey,
  createServiceError,
  detectFormat,
  generateUploadId,
  MAX_UPLOAD_SIZE_BYTES,
  nowIso,
  SUPPORTED_FORMATS,
} from "./utils/upload.utils";
import { inMemoryUploadStore } from "./store/in-memory-upload.store";
import { createUploadStorage } from "@/lib/storage/factory";
import { prismaUploadStore } from "@/lib/repositories/upload-center/prisma-upload.repository";

function resolvePayloadBuffer(payload: UploadRequest["payload"]): ArrayBuffer | null {
  if (payload.buffer) {
    return payload.buffer instanceof ArrayBuffer
      ? payload.buffer
      : payload.buffer.buffer.slice(
          payload.buffer.byteOffset,
          payload.buffer.byteOffset + payload.buffer.byteLength
        ) as ArrayBuffer;
  }
  if (payload.base64) {
    const binary = Buffer.from(payload.base64, "base64");
    return binary.buffer.slice(
      binary.byteOffset,
      binary.byteOffset + binary.byteLength
    ) as ArrayBuffer;
  }
  return null;
}

export function createUploadService(
  store: IUploadStore = process.env.DATABASE_URL ? prismaUploadStore : inMemoryUploadStore,
  storage: IUploadStorage = createUploadStorage()
): IUploadService {
  return {
    async upload(request: UploadRequest): Promise<UploadServiceResult<UploadInitResult>> {
      if (request.idempotencyKey) {
        const existing = await store.findByIdempotencyKey(request.idempotencyKey);
        if (existing.success && existing.data) {
          return {
            success: false,
            error: createServiceError(
              UploadErrorCode.DUPLICATE_UPLOAD,
              "Upload with this idempotency key already exists",
              { uploadId: existing.data.id }
            ),
          };
        }
      }

      if (request.sizeBytes > MAX_UPLOAD_SIZE_BYTES) {
        return {
          success: false,
          error: createServiceError(
            UploadErrorCode.FILE_TOO_LARGE,
            `File exceeds maximum size of ${MAX_UPLOAD_SIZE_BYTES} bytes`
          ),
        };
      }

      const format = request.format ?? detectFormat(request.mimeType, request.filename);
      if (!format || !SUPPORTED_FORMATS.has(format)) {
        return {
          success: false,
          error: createServiceError(
            UploadErrorCode.UNSUPPORTED_FORMAT,
            `Format not supported: ${request.mimeType}`
          ),
        };
      }

      const buffer = resolvePayloadBuffer(request.payload);
      if (!buffer && !request.payload.storageKey) {
        return {
          success: false,
          error: createServiceError(
            UploadErrorCode.VALIDATION_FAILED,
            "Upload payload must include buffer, base64, or storageKey"
          ),
        };
      }

      const uploadId = generateUploadId();
      const partitionKey = computePartitionKey(request.uploaderId, request.organizationId);
      const storageKey =
        request.payload.storageKey ??
        buildStorageKey(partitionKey, uploadId, request.filename);

      let checksum: string;
      if (buffer) {
        const putResult = await storage.put(storageKey, buffer);
        if (!putResult.success) return putResult as UploadServiceResult<UploadInitResult>;
        checksum = putResult.data.checksum;
      } else {
        checksum = "pre-staged";
      }

      const metadata: import("@/types/upload-center").UploadMetadata = {
        id: uploadId,
        idempotencyKey: request.idempotencyKey,
        partitionKey,
        originalFilename: request.filename,
        format,
        mimeType: request.mimeType,
        sizeBytes: request.sizeBytes,
        checksum,
        storageKey,
        tier: request.tier,
        programId: request.programId,
        programName: request.programName,
        language: request.language ?? "en",
        uploaderId: request.uploaderId,
        organizationId: request.organizationId,
        tags: request.tags ?? [],
        status: ProcessingStatus.QUEUED,
        currentStage: UploadPipelineStage.UPLOAD,
        uploadedAt: nowIso(),
        customFields: request.customFields,
      };

      const saveResult = await store.save(metadata);
      if (!saveResult.success) return saveResult as UploadServiceResult<UploadInitResult>;

      return {
        success: true,
        data: { uploadId, metadata, storageKey, checksum },
      };
    },

    async uploadChunk(_chunk: import("@/types/upload-center").UploadChunkRequest): Promise<UploadServiceResult<void>> {
      return {
        success: false,
        error: createServiceError(
          UploadErrorCode.NOT_IMPLEMENTED,
          "Chunked upload will be implemented with resumable storage backend"
        ),
      };
    },

    async getById(uploadId: string): Promise<UploadServiceResult<UploadRecord>> {
      const metaResult = await store.findById(uploadId);
      if (!metaResult.success) return metaResult as UploadServiceResult<UploadRecord>;
      if (!metaResult.data) {
        return {
          success: false,
          error: createServiceError(UploadErrorCode.NOT_FOUND, `Upload ${uploadId} not found`),
        };
      }

      const resourceResult = await store.findLearningResource(uploadId);
      if (!resourceResult.success) return resourceResult as UploadServiceResult<UploadRecord>;

      return {
        success: true,
        data: {
          metadata: metaResult.data,
          learningResource: resourceResult.data ?? undefined,
        },
      };
    },

    async list(query: UploadListQuery): Promise<UploadServiceResult<UploadListResult>> {
      return store.list(query);
    },

    async cancel(uploadId: string): Promise<UploadServiceResult<void>> {
      const result = await store.update(uploadId, {
        status: ProcessingStatus.FAILED,
      });
      return result;
    },
  };
}

export const uploadService = createUploadService();
