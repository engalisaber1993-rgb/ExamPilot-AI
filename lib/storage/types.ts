export type StorageProvider = "local" | "s3" | "r2" | "azure" | "gcs" | "postgres";

export type StorageObjectMeta = {
  key: string;
  sizeBytes: number;
  contentType: string;
  checksum?: string;
  createdAt: string;
  metadata?: Record<string, unknown>;
};

export type PutObjectInput = {
  key: string;
  data: Buffer | ArrayBuffer;
  contentType?: string;
  metadata?: Record<string, unknown>;
  isPrivate?: boolean;
};

export type SignedUrlOptions = {
  expiresInSeconds?: number;
  contentType?: string;
};

export interface IObjectStorage {
  readonly provider: StorageProvider;
  put(input: PutObjectInput): Promise<StorageObjectMeta>;
  get(key: string): Promise<Buffer>;
  delete(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
  list(prefix?: string): Promise<StorageObjectMeta[]>;
  getSignedUrl(key: string, options?: SignedUrlOptions): Promise<string>;
  getPublicUrl(key: string): string | null;
}

export type StorageConfig = {
  provider: StorageProvider;
  bucket?: string;
  region?: string;
  endpoint?: string;
  accessKey?: string;
  secretKey?: string;
  localPath?: string;
  publicUrl?: string;
  signedUrlTtl?: number;
};
