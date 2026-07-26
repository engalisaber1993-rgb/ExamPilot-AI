/**
 * Universal Upload Center — in-memory upload store.
 * Replace with Prisma-backed persistence in production.
 */

import type {
  IUploadStore,
  UploadLearningResource,
  UploadListQuery,
  UploadListResult,
  UploadMetadata,
  UploadServiceResult,
} from "@/types/upload-center";
import { UploadErrorCode } from "@/types/upload-center";
import { createServiceError } from "../utils/upload.utils";

const metadataStore = new Map<string, UploadMetadata>();
const idempotencyIndex = new Map<string, string>();
const learningResourceStore = new Map<string, UploadLearningResource>();

export const inMemoryUploadStore: IUploadStore = {
  async save(metadata: UploadMetadata): Promise<UploadServiceResult<void>> {
    metadataStore.set(metadata.id, metadata);
    if (metadata.idempotencyKey) {
      idempotencyIndex.set(metadata.idempotencyKey, metadata.id);
    }
    return { success: true, data: undefined };
  },

  async update(
    uploadId: string,
    patch: Partial<UploadMetadata>
  ): Promise<UploadServiceResult<void>> {
    const existing = metadataStore.get(uploadId);
    if (!existing) {
      return {
        success: false,
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Upload ${uploadId} not found`),
      };
    }
    metadataStore.set(uploadId, { ...existing, ...patch });
    return { success: true, data: undefined };
  },

  async findById(uploadId: string): Promise<UploadServiceResult<UploadMetadata | null>> {
    return { success: true, data: metadataStore.get(uploadId) ?? null };
  },

  async findByIdempotencyKey(
    key: string
  ): Promise<UploadServiceResult<UploadMetadata | null>> {
    const uploadId = idempotencyIndex.get(key);
    if (!uploadId) return { success: true, data: null };
    return { success: true, data: metadataStore.get(uploadId) ?? null };
  },

  async list(query: UploadListQuery): Promise<UploadServiceResult<UploadListResult>> {
    let items = Array.from(metadataStore.values());

    if (query.uploaderId) {
      items = items.filter((m) => m.uploaderId === query.uploaderId);
    }
    if (query.organizationId) {
      items = items.filter((m) => m.organizationId === query.organizationId);
    }
    if (query.programId) {
      items = items.filter((m) => m.programId === query.programId);
    }
    if (query.tier) {
      items = items.filter((m) => m.tier === query.tier);
    }
    if (query.status) {
      items = items.filter((m) => m.status === query.status);
    }

    items.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

    const limit = query.limit ?? 50;
    let startIndex = 0;

    if (query.cursor) {
      const cursorIndex = items.findIndex((m) => m.id === query.cursor);
      startIndex = cursorIndex >= 0 ? cursorIndex + 1 : 0;
    }

    const page = items.slice(startIndex, startIndex + limit);
    const nextCursor =
      startIndex + limit < items.length ? page[page.length - 1]?.id : undefined;

    return {
      success: true,
      data: { items: page, nextCursor, totalCount: items.length },
    };
  },

  async saveLearningResource(
    resource: UploadLearningResource
  ): Promise<UploadServiceResult<void>> {
    learningResourceStore.set(resource.uploadId, resource);
    return { success: true, data: undefined };
  },

  async findLearningResource(
    uploadId: string
  ): Promise<UploadServiceResult<UploadLearningResource | null>> {
    return { success: true, data: learningResourceStore.get(uploadId) ?? null };
  },
} as const;
