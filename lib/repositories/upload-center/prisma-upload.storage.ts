/**
 * Universal Upload Center — Prisma-backed blob storage.
 */

import { prisma } from "@/lib/db/prisma";
import type { IUploadStorage, UploadServiceResult } from "@/types/upload-center";
import { UploadErrorCode } from "@/types/upload-center";
import { computeChecksum, createServiceError } from "@/services/upload-center/utils/upload.utils";
import { asJsonValue } from "../base/utils";

function toArrayBuffer(data: Buffer): ArrayBuffer {
  return data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer;
}

function toBuffer(data: ArrayBuffer | Buffer): Buffer {
  return data instanceof ArrayBuffer ? Buffer.from(data) : data;
}

export const prismaUploadStorage: IUploadStorage = {
  async put(
    key: string,
    data: ArrayBuffer | Buffer,
    metadata?: Record<string, unknown>
  ): Promise<UploadServiceResult<{ key: string; checksum: string }>> {
    const buffer = toBuffer(data);
    const checksum = await computeChecksum(buffer);

    await prisma.storedBlob.upsert({
      where: { storageKey: key },
      create: {
        storageKey: key,
        data: new Uint8Array(buffer),
        checksum,
        sizeBytes: BigInt(buffer.byteLength),
        metadata: metadata ? asJsonValue(metadata) : undefined,
      },
      update: {
        data: new Uint8Array(buffer),
        checksum,
        sizeBytes: BigInt(buffer.byteLength),
        metadata: metadata ? asJsonValue(metadata) : undefined,
        deletedAt: null,
      },
    });

    return { success: true, data: { key, checksum } };
  },

  async get(key: string): Promise<UploadServiceResult<ArrayBuffer>> {
    const row = await prisma.storedBlob.findFirst({
      where: { storageKey: key, deletedAt: null },
    });

    if (!row) {
      return {
        success: false,
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Storage key ${key} not found`),
      };
    }

    return { success: true, data: toArrayBuffer(Buffer.from(row.data)) };
  },

  async delete(key: string): Promise<UploadServiceResult<void>> {
    await prisma.storedBlob.updateMany({
      where: { storageKey: key, deletedAt: null },
      data: { deletedAt: new Date() },
    });
    return { success: true, data: undefined };
  },

  async exists(key: string): Promise<UploadServiceResult<boolean>> {
    const row = await prisma.storedBlob.findFirst({
      where: { storageKey: key, deletedAt: null },
      select: { id: true },
    });
    return { success: true, data: row !== null };
  },
};
