/**
 * AI Processing Engine — shared utilities.
 */

import type { AiProcessingServiceError } from "@/types/ai-processing-engine";
import { AiProcessingErrorCode } from "@/types/ai-processing-engine";
import type { ConfidenceBand, QualityBand } from "@/types/ai-processing-engine";
import { ConfidenceBand as ConfidenceBandEnum, QualityBand as QualityBandEnum } from "@/types/ai-processing-engine";

export const AI_PROCESSING_PIPELINE_VERSION = 1;

export function nowIso(): string {
  return new Date().toISOString();
}

export function generateProcessingId(): string {
  return `aip_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function generateJobId(): string {
  return `aijob_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function computePartitionKey(resourceId: string): string {
  let hash = 0;
  for (let i = 0; i < resourceId.length; i++) {
    hash = (hash << 5) - hash + resourceId.charCodeAt(i);
    hash |= 0;
  }
  return `part_${Math.abs(hash) % 16}`;
}

export function createServiceError(
  code: string,
  message: string,
  details?: Record<string, unknown>
): AiProcessingServiceError {
  return { code, message, details };
}

export function createNotFoundError(message: string): AiProcessingServiceError {
  return createServiceError(AiProcessingErrorCode.NOT_FOUND, message);
}

export function confidenceBand(value: number): ConfidenceBand {
  if (value >= 0.9) return ConfidenceBandEnum.VERY_HIGH;
  if (value >= 0.75) return ConfidenceBandEnum.HIGH;
  if (value >= 0.5) return ConfidenceBandEnum.MEDIUM;
  return ConfidenceBandEnum.LOW;
}

export function qualityBand(value: number): QualityBand {
  if (value >= 85) return QualityBandEnum.EXCELLENT;
  if (value >= 70) return QualityBandEnum.GOOD;
  if (value >= 50) return QualityBandEnum.FAIR;
  return QualityBandEnum.POOR;
}

export function stubConfidence(value = 0.5) {
  return {
    value,
    band: confidenceBand(value),
    factors: [{ name: "stub", score: value }],
  };
}

export function stubQuality(value = 50) {
  return {
    value,
    band: qualityBand(value),
    dimensions: [{ name: "stub", score: value, weight: 1 }],
  };
}
