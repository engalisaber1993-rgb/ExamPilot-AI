import { createHash } from "crypto";

import type { IUploadStorage, UploadServiceResult } from "@/types/upload-center";
import { UploadErrorCode } from "@/types/upload-center";
import { createServiceError } from "@/services/upload-center/utils/upload.utils";

import type { IObjectStorage } from "./types";

function toBuffer(data: ArrayBuffer | Buffer): Buffer {
  return data instanceof ArrayBuffer ? Buffer.from(data) : data;
}

async function computeChecksum(data: ArrayBuffer | Buffer): Promise<string> {
  const buffer = toBuffer(data);
  return createHash("sha256").update(buffer).digest("hex");
}

/** Bridges IObjectStorage to the upload-center IUploadStorage contract. */
export function createUploadStorageAdapter(storage: IObjectStorage): IUploadStorage {
  return {
    async put(
      key: string,
      data: ArrayBuffer | Buffer,
      metadata?: Record<string, unknown>
    ): Promise<UploadServiceResult<{ key: string; checksum: string }>> {
      try {
        const buffer = toBuffer(data);
        const checksum = await computeChecksum(buffer);
        await storage.put({
          key,
          data: buffer,
          contentType: (metadata?.contentType as string) ?? "application/octet-stream",
          metadata,
          isPrivate: true,
        });
        return { success: true, data: { key, checksum } };
      } catch (error) {
        return {
          success: false,
          error: createServiceError(
            UploadErrorCode.STORAGE_ERROR,
            error instanceof Error ? error.message : "Storage upload failed"
          ),
        };
      }
    },

    async get(key: string): Promise<UploadServiceResult<ArrayBuffer>> {
      try {
        const buffer = await storage.get(key);
        return {
          success: true,
          data: buffer.buffer.slice(
            buffer.byteOffset,
            buffer.byteOffset + buffer.byteLength
          ) as ArrayBuffer,
        };
      } catch {
        return {
          success: false,
          error: createServiceError(UploadErrorCode.NOT_FOUND, `Storage key ${key} not found`),
        };
      }
    },

    async delete(key: string): Promise<UploadServiceResult<void>> {
      try {
        await storage.delete(key);
        return { success: true, data: undefined };
      } catch (error) {
        return {
          success: false,
          error: createServiceError(
            UploadErrorCode.STORAGE_ERROR,
            error instanceof Error ? error.message : "Storage delete failed"
          ),
        };
      }
    },

    async exists(key: string): Promise<UploadServiceResult<boolean>> {
      try {
        const exists = await storage.exists(key);
        return { success: true, data: exists };
      } catch (error) {
        return {
          success: false,
          error: createServiceError(
            UploadErrorCode.STORAGE_ERROR,
            error instanceof Error ? error.message : "Storage exists check failed"
          ),
        };
      }
    },
  };
}
