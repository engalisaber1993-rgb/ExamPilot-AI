/**
 * Universal Upload Center — in-memory job queue.
 * Replace with Redis/SQS/RabbitMQ in production for millions of uploads.
 */

import type {
  IUploadJobQueue,
  JobPriority,
  QueueStats,
  UploadServiceResult,
  UploadWorkerJob,
  UploadWorkerJobRecord,
  WorkerJobStatus,
} from "@/types/upload-center";
import {
  JobPriority as JobPriorityEnum,
  UploadErrorCode,
  WorkerJobStatus as WorkerJobStatusEnum,
  WorkerJobType,
} from "@/types/upload-center";
import { createServiceError, generateJobId, nowIso } from "../utils/upload.utils";

const jobStore = new Map<string, UploadWorkerJobRecord>();

function priorityWeight(priority: JobPriority): number {
  const weights: Record<JobPriority, number> = {
    [JobPriorityEnum.CRITICAL]: 4,
    [JobPriorityEnum.HIGH]: 3,
    [JobPriorityEnum.NORMAL]: 2,
    [JobPriorityEnum.LOW]: 1,
  };
  return weights[priority] ?? 2;
}

export const inMemoryUploadJobQueue: IUploadJobQueue = {
  async enqueue(
    job: UploadWorkerJob
  ): Promise<UploadServiceResult<UploadWorkerJobRecord>> {
    const record: UploadWorkerJobRecord = {
      ...job,
      status: WorkerJobStatusEnum.PENDING,
      createdAt: job.createdAt ?? nowIso(),
    };
    jobStore.set(job.jobId, record);
    return { success: true, data: record };
  },

  async claim(
    workerId: string,
    partitionKey?: string
  ): Promise<UploadServiceResult<UploadWorkerJobRecord | null>> {
    const pending = Array.from(jobStore.values())
      .filter((j) => j.status === WorkerJobStatusEnum.PENDING)
      .filter((j) => !partitionKey || j.partitionKey === partitionKey)
      .sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority));

    const job = pending[0];
    if (!job) return { success: true, data: null };

    const claimed: UploadWorkerJobRecord = {
      ...job,
      status: WorkerJobStatusEnum.CLAIMED,
      workerId,
      claimedAt: nowIso(),
    };
    jobStore.set(job.jobId, claimed);
    return { success: true, data: claimed };
  },

  async complete(jobId: string, result?: unknown): Promise<UploadServiceResult<void>> {
    const job = jobStore.get(jobId);
    if (!job) {
      return {
        success: false,
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }
    jobStore.set(jobId, {
      ...job,
      status: WorkerJobStatusEnum.COMPLETED,
      completedAt: nowIso(),
      result,
    });
    return { success: true, data: undefined };
  },

  async fail(jobId: string, error: string): Promise<UploadServiceResult<void>> {
    const job = jobStore.get(jobId);
    if (!job) {
      return {
        success: false,
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const nextAttempt = job.attempt + 1;
    const status: WorkerJobStatus =
      nextAttempt >= job.maxAttempts
        ? WorkerJobStatusEnum.DEAD_LETTER
        : WorkerJobStatusEnum.FAILED;

    jobStore.set(jobId, {
      ...job,
      status,
      attempt: nextAttempt,
      error,
      completedAt: nowIso(),
    });
    return { success: true, data: undefined };
  },

  async retry(jobId: string): Promise<UploadServiceResult<UploadWorkerJobRecord>> {
    const job = jobStore.get(jobId);
    if (!job) {
      return {
        success: false,
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const retried: UploadWorkerJobRecord = {
      ...job,
      jobId: generateJobId(),
      status: WorkerJobStatusEnum.PENDING,
      attempt: 0,
      error: undefined,
      workerId: undefined,
      claimedAt: undefined,
      completedAt: undefined,
      scheduledAt: nowIso(),
    };
    jobStore.set(retried.jobId, retried);
    return { success: true, data: retried };
  },

  async getStats(): Promise<UploadServiceResult<QueueStats>> {
    const jobs = Array.from(jobStore.values());
    const stats: QueueStats = {
      pending: 0,
      running: 0,
      completed: 0,
      failed: 0,
      deadLetter: 0,
      byPriority: {},
      byStage: {},
    };

    for (const job of jobs) {
      switch (job.status) {
        case WorkerJobStatusEnum.PENDING:
          stats.pending++;
          break;
        case WorkerJobStatusEnum.CLAIMED:
        case WorkerJobStatusEnum.RUNNING:
          stats.running++;
          break;
        case WorkerJobStatusEnum.COMPLETED:
          stats.completed++;
          break;
        case WorkerJobStatusEnum.FAILED:
          stats.failed++;
          break;
        case WorkerJobStatusEnum.DEAD_LETTER:
          stats.deadLetter++;
          break;
      }

      stats.byPriority[job.priority] = (stats.byPriority[job.priority] ?? 0) + 1;
      if (job.stage) {
        stats.byStage[job.stage] = (stats.byStage[job.stage] ?? 0) + 1;
      }
    }

    return { success: true, data: stats };
  },

  async list(
    query: import("@/types/upload-center").JobListQuery
  ): Promise<UploadServiceResult<import("@/types/upload-center").JobListResult>> {
    let jobs = Array.from(jobStore.values());

    if (query.status) {
      jobs = jobs.filter((job) => job.status === query.status);
    }
    if (query.uploadId) {
      jobs = jobs.filter((job) => job.uploadId === query.uploadId);
    }
    if (query.partitionKey) {
      jobs = jobs.filter((job) => job.partitionKey === query.partitionKey);
    }

    jobs.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    const limit = query.limit ?? 50;
    let startIndex = 0;

    if (query.cursor) {
      const cursorIndex = jobs.findIndex((job) => job.jobId === query.cursor);
      startIndex = cursorIndex >= 0 ? cursorIndex + 1 : 0;
    }

    const page = jobs.slice(startIndex, startIndex + limit);
    const nextCursor =
      startIndex + limit < jobs.length ? page[page.length - 1]?.jobId : undefined;

    return { success: true, data: { jobs: page, nextCursor } };
  },
} as const;

/** Factory for creating process_upload jobs. */
export function createProcessUploadJob(
  uploadId: string,
  partitionKey: string,
  options?: import("@/types/upload-center").UploadPipelineOptions
): UploadWorkerJob {
  return {
    jobId: generateJobId(),
    type: WorkerJobType.PROCESS_UPLOAD,
    uploadId,
    partitionKey,
    options,
    priority: (options?.priority as JobPriority) ?? JobPriorityEnum.NORMAL,
    attempt: 0,
    maxAttempts: 3,
    scheduledAt: nowIso(),
    createdAt: nowIso(),
  };
}
