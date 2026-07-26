import { createHash } from "crypto";
import { mkdir, readFile, readdir, rm, stat, writeFile } from "fs/promises";
import { dirname, join } from "path";

import type { IObjectStorage, PutObjectInput, SignedUrlOptions, StorageObjectMeta } from "./types";

function toBuffer(data: Buffer | ArrayBuffer): Buffer {
  return data instanceof Buffer ? data : Buffer.from(new Uint8Array(data));
}

function computeChecksum(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

export function createLocalStorage(basePath = ".storage"): IObjectStorage {
  const root = join(process.cwd(), basePath);

  async function resolvePath(key: string): Promise<string> {
    const filePath = join(root, key);
    if (!filePath.startsWith(root)) {
      throw new Error("Invalid storage key");
    }
    return filePath;
  }

  return {
    provider: "local",

    async put(input: PutObjectInput): Promise<StorageObjectMeta> {
      const buffer = toBuffer(input.data);
      const filePath = await resolvePath(input.key);
      await mkdir(dirname(filePath), { recursive: true });
      await writeFile(filePath, buffer);

      const metaPath = `${filePath}.meta.json`;
      const createdAt = new Date().toISOString();
      const meta: StorageObjectMeta = {
        key: input.key,
        sizeBytes: buffer.byteLength,
        contentType: input.contentType ?? "application/octet-stream",
        checksum: computeChecksum(buffer),
        createdAt,
        metadata: input.metadata,
      };
      await writeFile(metaPath, JSON.stringify(meta));

      return meta;
    },

    async get(key: string): Promise<Buffer> {
      const filePath = await resolvePath(key);
      return readFile(filePath);
    },

    async delete(key: string): Promise<void> {
      const filePath = await resolvePath(key);
      await rm(filePath, { force: true });
      await rm(`${filePath}.meta.json`, { force: true });
    },

    async exists(key: string): Promise<boolean> {
      try {
        const filePath = await resolvePath(key);
        await stat(filePath);
        return true;
      } catch {
        return false;
      }
    },

    async list(prefix = ""): Promise<StorageObjectMeta[]> {
      const results: StorageObjectMeta[] = [];

      async function walk(dir: string, relPrefix: string): Promise<void> {
        let entries;
        try {
          entries = await readdir(dir, { withFileTypes: true });
        } catch {
          return;
        }

        for (const entry of entries) {
          if (entry.name.endsWith(".meta.json")) continue;
          const relPath = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
          const fullPath = join(dir, entry.name);

          if (entry.isDirectory()) {
            await walk(fullPath, relPath);
          } else if (!prefix || relPath.startsWith(prefix)) {
            const metaPath = `${fullPath}.meta.json`;
            try {
              const metaRaw = await readFile(metaPath, "utf-8");
              results.push(JSON.parse(metaRaw) as StorageObjectMeta);
            } catch {
              const fileStat = await stat(fullPath);
              results.push({
                key: relPath,
                sizeBytes: fileStat.size,
                contentType: "application/octet-stream",
                createdAt: fileStat.birthtime.toISOString(),
              });
            }
          }
        }
      }

      await walk(root, "");
      return results;
    },

    async getSignedUrl(key: string, options?: SignedUrlOptions): Promise<string> {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
      const ttl = options?.expiresInSeconds ?? 3600;
      const expires = Math.floor(Date.now() / 1000) + ttl;
      return `${appUrl}/api/storage/local/${encodeURIComponent(key)}?expires=${expires}`;
    },

    getPublicUrl(key: string): string | null {
      const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
      return `${appUrl}/api/storage/local/${encodeURIComponent(key)}`;
    },
  };
}
