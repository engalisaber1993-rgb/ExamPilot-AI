/**
 * Universal Upload Center — shared utilities.
 */

import { createHash } from "crypto";

import {
  UploadFormat,
  UploadMimeType,
  type UploadFormat as UploadFormatType,
} from "@/types/upload-center";

const MIME_TO_FORMAT: Record<string, UploadFormatType> = {
  [UploadMimeType.PDF]: UploadFormat.PDF,
  [UploadMimeType.DOCX]: UploadFormat.DOCX,
  [UploadMimeType.PPTX]: UploadFormat.PPTX,
  [UploadMimeType.TXT]: UploadFormat.TXT,
  [UploadMimeType.MARKDOWN]: UploadFormat.MD,
  [UploadMimeType.PNG]: UploadFormat.PNG,
  [UploadMimeType.JPG]: UploadFormat.JPG,
  // JPG and JPEG share the same MIME type (image/jpeg)
  [UploadMimeType.CSV]: UploadFormat.CSV,
  [UploadMimeType.XLSX]: UploadFormat.XLSX,
};

const EXT_TO_FORMAT: Record<string, UploadFormatType> = {
  pdf: UploadFormat.PDF,
  docx: UploadFormat.DOCX,
  pptx: UploadFormat.PPTX,
  txt: UploadFormat.TXT,
  md: UploadFormat.MD,
  markdown: UploadFormat.MARKDOWN,
  png: UploadFormat.PNG,
  jpg: UploadFormat.JPG,
  jpeg: UploadFormat.JPEG,
  csv: UploadFormat.CSV,
  xlsx: UploadFormat.XLSX,
};

export const SUPPORTED_FORMATS = new Set<string>(Object.values(UploadFormat));

export const MAX_UPLOAD_SIZE_BYTES = 500 * 1024 * 1024; // 500 MB

export function detectFormat(
  mimeType: string,
  filename?: string
): UploadFormatType | null {
  const normalized = mimeType.toLowerCase().split(";")[0].trim();
  const fromMime = MIME_TO_FORMAT[normalized];
  if (fromMime) return fromMime;

  if (filename) {
    const ext = filename.split(".").pop()?.toLowerCase();
    if (ext && ext in EXT_TO_FORMAT) {
      return EXT_TO_FORMAT[ext];
    }
  }

  return null;
}

export function generateUploadId(): string {
  return `upl_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

export function generateJobId(): string {
  return `job_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

export function computePartitionKey(
  uploaderId: string,
  organizationId?: string
): string {
  return organizationId ?? uploaderId;
}

export async function computeChecksum(data: ArrayBuffer | Buffer): Promise<string> {
  const buffer = data instanceof ArrayBuffer ? Buffer.from(data) : data;
  return createHash("sha256").update(buffer).digest("hex");
}

export function buildStorageKey(
  partitionKey: string,
  uploadId: string,
  filename: string
): string {
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `uploads/${partitionKey}/${uploadId}/${safeName}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createStageError(
  code: string,
  message: string,
  stage: import("@/types/upload-center").UploadPipelineStage,
  recoverable = false
): import("@/types/upload-center").UploadPipelineError {
  return { code, message, stage, recoverable };
}

export function createServiceError(
  code: import("@/types/upload-center").UploadErrorCode,
  message: string,
  details?: Record<string, unknown>
): import("@/types/upload-center").UploadServiceError {
  return { code, message, details };
}
