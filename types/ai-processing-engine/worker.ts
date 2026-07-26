/**
 * AI Processing Engine — async worker and queue types.
 */

import type { AiProcessingInput } from "./input";
import type { AiProcessingOptions } from "./pipeline";
import type { AiJobPriority, AiProcessingStage } from "./enums";

/** Job type for AI worker dispatch. */
export const AiWorkerJobType = {
  PROCESS_RESOURCE: "process_resource",
  RETRY_STAGE: "retry_stage",
  REPROCESS: "reprocess",
} as const;

export type AiWorkerJobType =
  (typeof AiWorkerJobType)[keyof typeof AiWorkerJobType];

/** Job status in the queue. */
export const AiWorkerJobStatus = {
  PENDING: "pending",
  CLAIMED: "claimed",
  RUNNING: "running",
  COMPLETED: "completed",
  FAILED: "failed",
  DEAD_LETTER: "dead_letter",
} as const;

export type AiWorkerJobStatus =
  (typeof AiWorkerJobStatus)[keyof typeof AiWorkerJobStatus];

/** Job payload for background AI processing. */
export type AiWorkerJob = {
  jobId: string;
  type: AiWorkerJobType;
  resourceId: string;
  processingId: string;
  partitionKey: string;
  /** Full input envelope for worker execution. */
  input: AiProcessingInput;
  stage?: AiProcessingStage;
  options?: AiProcessingOptions;
  priority: AiJobPriority;
  attempt: number;
  maxAttempts: number;
  scheduledAt: string;
  createdAt: string;
  idempotencyKey?: string;
};

/** Job record as stored in queue. */
export type AiWorkerJobRecord = AiWorkerJob & {
  status: AiWorkerJobStatus;
  workerId?: string;
  claimedAt?: string;
  completedAt?: string;
  error?: string;
  result?: unknown;
};

/** Queue statistics for monitoring. */
export type AiQueueStats = {
  pending: number;
  running: number;
  completed: number;
  failed: number;
  deadLetter: number;
  byPriority: Record<string, number>;
  byStage: Record<string, number>;
};

export type AiJobListQuery = {
  status?: AiWorkerJobStatus;
  resourceId?: string;
  partitionKey?: string;
  cursor?: string;
  limit?: number;
};

export type AiJobListResult = {
  jobs: AiWorkerJobRecord[];
  nextCursor?: string;
};

/** Worker heartbeat for health monitoring. */
export type AiWorkerHeartbeat = {
  workerId: string;
  hostname: string;
  startedAt: string;
  lastHeartbeatAt: string;
  activeJobs: number;
  processedCount: number;
  failedCount: number;
};
