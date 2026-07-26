import type { IObjectStorage, StorageConfig } from "./types";
import { createLocalStorage } from "./local.storage";
import { createS3Storage } from "./s3.storage";
import { createUploadStorageAdapter } from "./upload-storage.adapter";
import type { IUploadStorage } from "@/types/upload-center";
import { prismaUploadStorage } from "@/lib/repositories/upload-center/prisma-upload.storage";

let cachedStorage: IObjectStorage | null = null;

function readConfig(): StorageConfig {
  const provider = (process.env.STORAGE_PROVIDER ?? "local") as StorageConfig["provider"];

  return {
    provider,
    bucket: process.env.STORAGE_BUCKET,
    region: process.env.STORAGE_REGION ?? "auto",
    endpoint: process.env.STORAGE_ENDPOINT,
    accessKey: process.env.STORAGE_ACCESS_KEY,
    secretKey: process.env.STORAGE_SECRET_KEY,
    localPath: process.env.STORAGE_LOCAL_PATH ?? ".storage",
    publicUrl: process.env.STORAGE_PUBLIC_URL,
    signedUrlTtl: Number(process.env.STORAGE_SIGNED_URL_TTL ?? 3600),
  };
}

export function createObjectStorage(config?: StorageConfig): IObjectStorage {
  const cfg = config ?? readConfig();

  switch (cfg.provider) {
    case "s3":
    case "r2":
      return createS3Storage(cfg);
    case "local":
      return createLocalStorage(cfg.localPath);
    case "postgres":
      throw new Error("Use createUploadStorage() for postgres blob storage");
    case "azure":
    case "gcs":
      // Azure and GCS use S3-compatible endpoints when configured via STORAGE_ENDPOINT
      if (cfg.endpoint && cfg.accessKey && cfg.secretKey) {
        return createS3Storage(cfg);
      }
      throw new Error(
        `${cfg.provider} storage requires STORAGE_ENDPOINT, STORAGE_ACCESS_KEY, and STORAGE_SECRET_KEY`
      );
    default:
      return createLocalStorage(cfg.localPath);
  }
}

export function getObjectStorage(): IObjectStorage {
  if (!cachedStorage) {
    cachedStorage = createObjectStorage();
  }
  return cachedStorage;
}

export function createUploadStorage(): IUploadStorage {
  const provider = process.env.STORAGE_PROVIDER ?? "local";

  if (provider === "postgres") {
    return prismaUploadStorage;
  }

  return createUploadStorageAdapter(getObjectStorage());
}

export function resetStorageCache(): void {
  cachedStorage = null;
}
