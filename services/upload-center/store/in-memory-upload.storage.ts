/**
 * Universal Upload Center — in-memory file storage.
 * Replace with S3/GCS/Azure Blob in production.
 */

import type { IUploadStorage, UploadServiceResult } from "@/types/upload-center";
import { UploadErrorCode } from "@/types/upload-center";
import { computeChecksum, createServiceError } from "../utils/upload.utils";

const blobStore = new Map<string, ArrayBuffer>();

export const inMemoryUploadStorage: IUploadStorage = {
  async put(
    key: string,
    data: ArrayBuffer | Buffer
  ): Promise<UploadServiceResult<{ key: string; checksum: string }>> {
    const buffer = data instanceof ArrayBuffer ? data : data.buffer.slice(
      data.byteOffset,
      data.byteOffset + data.byteLength
    ) as ArrayBuffer;
    blobStore.set(key, buffer);
    const checksum = await computeChecksum(buffer);
    return { success: true, data: { key, checksum } };
  },

  async get(key: string): Promise<UploadServiceResult<ArrayBuffer>> {
    const data = blobStore.get(key);
    if (!data) {
      return {
        success: false,
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Storage key ${key} not found`),
      };
    }
    return { success: true, data };
  },

  async delete(key: string): Promise<UploadServiceResult<void>> {
    blobStore.delete(key);
    return { success: true, data: undefined };
  },

  async exists(key: string): Promise<UploadServiceResult<boolean>> {
    return { success: true, data: blobStore.has(key) };
  },
} as const;
