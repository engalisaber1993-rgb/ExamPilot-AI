/**
 * AI Processing Engine — processing history and versioning types.
 */

import type { AiProcessingStage, AiProcessingStatus } from "./enums";
import type { AiProcessingOptions, AiStageResult } from "./pipeline";
import type { ConfidenceScore, QualityScore } from "./scoring";

/** Single processing history entry for audit and replay. */
export type ProcessingHistoryEntry = {
  id: string;
  processingId: string;
  resourceId: string;
  uploadId?: string;
  status: AiProcessingStatus;
  stages: AiStageResult[];
  options?: AiProcessingOptions;
  aggregateConfidence?: ConfidenceScore;
  aggregateQuality?: QualityScore;
  providerId?: string;
  modelId?: string;
  pipelineVersion: number;
  contentVersion: number;
  startedAt: string;
  completedAt?: string;
  durationMs?: number;
  error?: string;
};

/** Version record for learning resource AI processing. */
export type ProcessingVersionRecord = {
  resourceId: string;
  version: number;
  processingId: string;
  status: AiProcessingStatus;
  createdAt: string;
  updatedAt: string;
  stageSnapshot: Partial<Record<AiProcessingStage, unknown>>;
  providerId?: string;
  modelId?: string;
};

/** Query for processing history. */
export type ProcessingHistoryQuery = {
  resourceId?: string;
  uploadId?: string;
  status?: AiProcessingStatus;
  cursor?: string;
  limit?: number;
};

export type ProcessingHistoryResult = {
  entries: ProcessingHistoryEntry[];
  nextCursor?: string;
};
