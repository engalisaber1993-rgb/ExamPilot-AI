import { createHash, createHmac } from "crypto";

import type { IObjectStorage, PutObjectInput, SignedUrlOptions, StorageConfig, StorageObjectMeta } from "./types";

function toBuffer(data: Buffer | ArrayBuffer): Buffer {
  return data instanceof Buffer ? data : Buffer.from(new Uint8Array(data));
}

function sha256(data: Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

function hmacSha256(key: string, data: string): string {
  return createHmac("sha256", key).update(data).digest("hex");
}

function encodePath(key: string): string {
  return key.split("/").map(encodeURIComponent).join("/");
}

/**
 * S3-compatible storage (AWS S3, Cloudflare R2, MinIO).
 * Uses AWS Signature V4 via fetch — no SDK required.
 */
export function createS3Storage(config: StorageConfig): IObjectStorage {
  const bucket = config.bucket!;
  const region = config.region ?? "auto";
  const endpoint = config.endpoint ?? `https://s3.${region}.amazonaws.com`;
  const accessKey = config.accessKey ?? "";
  const secretKey = config.secretKey ?? "";
  const provider = config.provider === "r2" ? "r2" : "s3";

  function objectUrl(key: string): string {
    if (config.endpoint) {
      return `${endpoint.replace(/\/$/, "")}/${bucket}/${encodePath(key)}`;
    }
    return `https://${bucket}.s3.${region}.amazonaws.com/${encodePath(key)}`;
  }

  async function signedRequest(
    method: string,
    key: string,
    body?: Buffer,
    contentType?: string
  ): Promise<Response> {
    const url = objectUrl(key);
    const now = new Date();
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
    const dateStamp = amzDate.slice(0, 8);
    const payloadHash = body ? sha256(body) : sha256(Buffer.alloc(0));

    const headers: Record<string, string> = {
      host: new URL(url).host,
      "x-amz-content-sha256": payloadHash,
      "x-amz-date": amzDate,
    };
    if (contentType) headers["content-type"] = contentType;

    const signedHeaders = Object.keys(headers).sort().join(";");
    const canonicalHeaders = Object.keys(headers)
      .sort()
      .map((k) => `${k}:${headers[k]}`)
      .join("\n");

    const canonicalRequest = [
      method,
      `/${bucket}/${encodePath(key)}`,
      "",
      `${canonicalHeaders}\n`,
      signedHeaders,
      payloadHash,
    ].join("\n");

    const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;
    const stringToSign = [
      "AWS4-HMAC-SHA256",
      amzDate,
      credentialScope,
      sha256(Buffer.from(canonicalRequest)),
    ].join("\n");

    const kDate = createHmac("sha256", `AWS4${secretKey}`).update(dateStamp).digest();
    const kRegion = createHmac("sha256", kDate).update(region).digest();
    const kService = createHmac("sha256", kRegion).update("s3").digest();
    const kSigning = createHmac("sha256", kService).update("aws4_request").digest();
    const signature = createHmac("sha256", kSigning).update(stringToSign).digest("hex");

    const authorization = [
      `AWS4-HMAC-SHA256 Credential=${accessKey}/${credentialScope}`,
      `SignedHeaders=${signedHeaders}`,
      `Signature=${signature}`,
    ].join(", ");

    const reqHeaders: Record<string, string> = {
      ...headers,
      Authorization: authorization,
    };

    return fetch(url, {
      method,
      headers: reqHeaders,
      body: body ? new Uint8Array(body) : undefined,
    });
  }

  return {
    provider,

    async put(input: PutObjectInput): Promise<StorageObjectMeta> {
      const buffer = toBuffer(input.data);
      const contentType = input.contentType ?? "application/octet-stream";
      const response = await signedRequest("PUT", input.key, buffer, contentType);

      if (!response.ok) {
        const text = await response.text();
        throw new Error(`S3 upload failed (${response.status}): ${text}`);
      }

      return {
        key: input.key,
        sizeBytes: buffer.byteLength,
        contentType,
        checksum: sha256(buffer),
        createdAt: new Date().toISOString(),
        metadata: input.metadata,
      };
    },

    async get(key: string): Promise<Buffer> {
      const response = await signedRequest("GET", key);
      if (!response.ok) {
        throw new Error(`S3 download failed (${response.status})`);
      }
      const arrayBuffer = await response.arrayBuffer();
      return Buffer.from(arrayBuffer);
    },

    async delete(key: string): Promise<void> {
      const response = await signedRequest("DELETE", key);
      if (!response.ok && response.status !== 404) {
        throw new Error(`S3 delete failed (${response.status})`);
      }
    },

    async exists(key: string): Promise<boolean> {
      const response = await signedRequest("HEAD", key);
      return response.ok;
    },

    async list(prefix = ""): Promise<StorageObjectMeta[]> {
      const listUrl = `${endpoint.replace(/\/$/, "")}/${bucket}?list-type=2${prefix ? `&prefix=${encodeURIComponent(prefix)}` : ""}`;
      const response = await fetch(listUrl);
      if (!response.ok) return [];

      const xml = await response.text();
      const keys = [...xml.matchAll(/<Key>([^<]+)<\/Key>/g)].map((m) => m[1]!);
      const sizes = [...xml.matchAll(/<Size>([^<]+)<\/Size>/g)].map((m) => Number(m[1]));
      const dates = [...xml.matchAll(/<LastModified>([^<]+)<\/LastModified>/g)].map((m) => m[1]!);

      return keys.map((key, i) => ({
        key,
        sizeBytes: sizes[i] ?? 0,
        contentType: "application/octet-stream",
        createdAt: dates[i] ?? new Date().toISOString(),
      }));
    },

    async getSignedUrl(key: string, options?: SignedUrlOptions): Promise<string> {
      const ttl = options?.expiresInSeconds ?? config.signedUrlTtl ?? 3600;
      const expires = Math.floor(Date.now() / 1000) + ttl;
      const amzDate = new Date().toISOString().replace(/[:-]|\.\d{3}/g, "");
      const dateStamp = amzDate.slice(0, 8);
      const credentialScope = `${dateStamp}/${region}/s3/aws4_request`;

      const queryParams = new URLSearchParams({
        "X-Amz-Algorithm": "AWS4-HMAC-SHA256",
        "X-Amz-Credential": `${accessKey}/${credentialScope}`,
        "X-Amz-Date": amzDate,
        "X-Amz-Expires": String(ttl),
        "X-Amz-SignedHeaders": "host",
      });

      const canonicalQuery = [...queryParams.entries()]
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
        .join("&");

      const host = new URL(objectUrl(key)).host;
      const canonicalRequest = [
        "GET",
        `/${bucket}/${encodePath(key)}`,
        canonicalQuery,
        `host:${host}\n`,
        "host",
        "UNSIGNED-PAYLOAD",
      ].join("\n");

      const stringToSign = [
        "AWS4-HMAC-SHA256",
        amzDate,
        credentialScope,
        sha256(Buffer.from(canonicalRequest)),
      ].join("\n");

      const kDate = createHmac("sha256", `AWS4${secretKey}`).update(dateStamp).digest();
      const kRegion = createHmac("sha256", kDate).update(region).digest();
      const kService = createHmac("sha256", kRegion).update("s3").digest();
      const kSigning = createHmac("sha256", kService).update("aws4_request").digest();
      const signature = createHmac("sha256", kSigning).update(stringToSign).digest("hex");

      return `${objectUrl(key)}?${canonicalQuery}&X-Amz-Signature=${signature}`;
    },

    getPublicUrl(key: string): string | null {
      if (!config.publicUrl) return null;
      return `${config.publicUrl.replace(/\/$/, "")}/${encodePath(key)}`;
    },
  };
}
