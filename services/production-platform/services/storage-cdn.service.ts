/**
 * Enterprise Production Readiness Platform — storage and CDN services.
 */

import type {
  CdnCacheStatus,
  ICdnService,
  IFileStorageService,
  StorageObject,
} from "@/types/production-platform";
import { generateEntityId, nowIso, success } from "../utils/production.utils";

const storage = new Map<string, { content: Buffer; contentType: string; createdAt: string }>();

export function createFileStorageService(): IFileStorageService {
  return {
    async upload(key, content, contentType) {
      const createdAt = nowIso();
      storage.set(key, { content, contentType, createdAt });
      const obj: StorageObject = {
        key,
        bucket: "exampilot-storage",
        sizeBytes: content.length,
        contentType,
        createdAt,
      };
      return success(obj);
    },

    async download(key) {
      const obj = storage.get(key);
      if (!obj) return { success: false, error: { code: "NOT_FOUND", message: `Object not found: ${key}` } };
      return success(obj.content);
    },

    async delete(key) {
      storage.delete(key);
      return success(undefined);
    },

    async list(prefix) {
      const objects: StorageObject[] = [];
      for (const [key, val] of storage.entries()) {
        if (!prefix || key.startsWith(prefix)) {
          objects.push({ key, bucket: "exampilot-storage", sizeBytes: val.content.length, contentType: val.contentType, createdAt: val.createdAt });
        }
      }
      return success(objects);
    },
  };
}

export function createCdnService(): ICdnService {
  return {
    async purge(path) {
      return success({ purged: true });
    },

    async getCacheStatus(path) {
      const status: CdnCacheStatus = { path, cached: true, ttlSeconds: 3600, hitRate: 0.85 };
      return success(status);
    },

    async getStats() {
      return success({ hitRate: 0.85, bandwidthGb: 0 });
    },
  };
}

export const fileStorageService = createFileStorageService();
export const cdnService = createCdnService();
