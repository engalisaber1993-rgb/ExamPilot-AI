/**
 * Universal Upload Center — processing queue models.
 * Designed for horizontal scaling and millions of uploads.
 */

import type { JobPriority, ProcessingStatus, UploadPipelineStage } from "./enums";
import type { UploadPipelineOptions } from "./pipeline";

/** Job type for worker dispatch. */
export const WorkerJobType = {
  PROCESS_UPLOAD: "process_upload",
  RETRY_STAGE: "retry_stage",
  REPROCESS: "reprocess",
  CLEANUP: "cleanup",
} as const;

export type WorkerJobType = (typeof WorkerJobType)[keyof typeof WorkerJobType];

/** Job payload for background processing. */
export type UploadWorkerJob = {
  /** Unique job identifier. */
  jobId: string;
  /** Job type. */
  type: WorkerJobType;
  /** Target upload ID. */
  uploadId: string;
  /** Partition key for worker affinity. */
  partitionKey: string;
  /** Pipeline stage to execute (for RETRY_STAGE). */
  stage?: UploadPipelineStage;
  /** Pipeline options. */
  options?: UploadPipelineOptions;
  /** Job priority. */
  priority: JobPriority;
  /** Attempt count for retry logic. */
  attempt: number;
  /** Maximum retry attempts. */
  maxAttempts: number;
  /** Scheduled execution time (ISO 8601). */
  scheduledAt: string;
  /** Job creation time. */
  createdAt: string;
  /** Idempotency key. */
  idempotencyKey?: string;
};

/** Job status in the queue. */
export const WorkerJobStatus = {
  PENDING: "pending",
  CLAIMED: "claimed",
  RUNNING: "running",
  COMPLETED: "completed",
  FAILED: "failed",
  DEAD_LETTER: "dead_letter",
} as const;

export type WorkerJobStatus =
  (typeof WorkerJobStatus)[keyof typeof WorkerJobStatus];

/** Job record as stored in queue. */
export type UploadWorkerJobRecord = UploadWorkerJob & {
  status: WorkerJobStatus;
  workerId?: string;
  claimedAt?: string;
  completedAt?: string;
  error?: string;
  result?: unknown;
};

/** Processing queue model — aggregate view of queue state for a partition. */
export type ProcessingQueueModel = {
  partitionKey: string;
  pendingJobs: UploadWorkerJobRecord[];
  runningJobs: UploadWorkerJobRecord[];
  completedCount: number;
  failedCount: number;
  deadLetterCount: number;
  oldestPendingAt?: string;
  updatedAt: string;
};

/** Stage progress model — tracks pipeline stage execution for an upload. */
export type StageProgressModel = {
  uploadId: string;
  currentStage: UploadPipelineStage;
  completedStages: UploadPipelineStage[];
  failedStage?: UploadPipelineStage;
  processingStatus: ProcessingStatus;
  startedAt: string;
  updatedAt: string;
  stageDurationsMs: Partial<Record<UploadPipelineStage, number>>;
};

/** Worker heartbeat for health monitoring. */
export type WorkerHeartbeat = {
  workerId: string;
  hostname: string;
  startedAt: string;
  lastHeartbeatAt: string;
  activeJobs: number;
  processedCount: number;
  failedCount: number;
};

/** Queue statistics for monitoring at scale. */
export type QueueStats = {
  pending: number;
  running: number;
  completed: number;
  failed: number;
  deadLetter: number;
  byPriority: Record<string, number>;
  byStage: Record<string, number>;
};

/** Cursor-based job listing for admin/monitoring. */
export type JobListQuery = {
  status?: WorkerJobStatus;
  uploadId?: string;
  partitionKey?: string;
  cursor?: string;
  limit?: number;
};

export type JobListResult = {
  jobs: UploadWorkerJobRecord[];
  nextCursor?: string;
};

/** Worker pool configuration. */
export type WorkerPoolConfig = {
  poolId: string;
  workerCount: number;
  pollIntervalMs: number;
  partitionKey?: string;
  maxConcurrentJobs?: number;
};
