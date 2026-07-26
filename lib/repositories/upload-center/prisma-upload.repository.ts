/**
 * Universal Upload Center — Prisma-backed upload metadata store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import type {
  IUploadStore,
  UploadLearningResource,
  UploadListQuery,
  UploadMetadata,
} from "@/types/upload-center";
import { UploadErrorCode } from "@/types/upload-center";
import { createServiceError } from "@/services/upload-center/utils/upload.utils";

import { createPrismaEntityCollection, findEntityByLookupKey } from "../base/entity-collection";

const metadata = createPrismaEntityCollection<UploadMetadata>(
  PlatformModule.UPLOAD_CENTER,
  "upload_metadata",
  (item) => ({
    ownerId: item.uploaderId,
    status: item.status,
    lookupKey: item.idempotencyKey,
  })
);

const learningResources = createPrismaEntityCollection<UploadLearningResource>(
  PlatformModule.UPLOAD_CENTER,
  "learning_resource",
  (resource) => ({
    parentId: resource.uploadId,
  })
);

export const prismaUploadStore: IUploadStore = {
  async save(uploadMetadata) {
    await metadata.save(uploadMetadata);
    return { success: true, data: undefined };
  },

  async update(uploadId, patch) {
    const existing = await metadata.findById(uploadId);
    if (!existing) {
      return {
        success: false,
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Upload ${uploadId} not found`),
      };
    }
    await metadata.save({ ...existing, ...patch });
    return { success: true, data: undefined };
  },

  async findById(uploadId) {
    return { success: true, data: await metadata.findById(uploadId) };
  },

  async findByIdempotencyKey(key) {
    const match = await findEntityByLookupKey<UploadMetadata>(
      PlatformModule.UPLOAD_CENTER,
      "upload_metadata",
      key
    );
    return { success: true, data: match };
  },

  async list(query: UploadListQuery) {
    const items = await metadata.filter((item) => {
      if (query.uploaderId && item.uploaderId !== query.uploaderId) return false;
      if (query.organizationId && item.organizationId !== query.organizationId) return false;
      if (query.programId && item.programId !== query.programId) return false;
      if (query.tier && item.tier !== query.tier) return false;
      if (query.status && item.status !== query.status) return false;
      return true;
    });

    items.sort((a, b) => b.uploadedAt.localeCompare(a.uploadedAt));

    const limit = query.limit ?? 50;
    let startIndex = 0;

    if (query.cursor) {
      const cursorIndex = items.findIndex((item) => item.id === query.cursor);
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

  async saveLearningResource(resource) {
    await learningResources.save(resource);
    return { success: true, data: undefined };
  },

  async findLearningResource(uploadId) {
    return {
      success: true,
      data: await learningResources.findOne((resource) => resource.uploadId === uploadId),
    };
  },
};
