/**
 * AI Processing Engine — in-memory job queue.
 * Replace with Redis/SQS in production.
 */

import type {
  AiJobPriority,
  AiProcessingInput,
  AiProcessingOptions,
  AiQueueStats,
  IAiProcessingJobQueue,
  AiWorkerJob,
  AiWorkerJobRecord,
  AiWorkerJobStatus,
} from "@/types/ai-processing-engine";
import {
  AiJobPriority as AiJobPriorityEnum,
  AiProcessingErrorCode,
  AiWorkerJobStatus as AiWorkerJobStatusEnum,
  AiWorkerJobType,
} from "@/types/ai-processing-engine";
import {
  computePartitionKey,
  createServiceError,
  generateJobId,
  generateProcessingId,
  nowIso,
} from "../utils/ai-processing.utils";

const jobStore = new Map<string, AiWorkerJobRecord>();

function priorityWeight(priority: AiJobPriority): number {
  const weights: Record<AiJobPriority, number> = {
    [AiJobPriorityEnum.CRITICAL]: 4,
    [AiJobPriorityEnum.HIGH]: 3,
    [AiJobPriorityEnum.NORMAL]: 2,
    [AiJobPriorityEnum.LOW]: 1,
  };
  return weights[priority] ?? 2;
}

export const inMemoryAiProcessingJobQueue: IAiProcessingJobQueue = {
  async enqueue(job) {
    const record: AiWorkerJobRecord = {
      ...job,
      status: AiWorkerJobStatusEnum.PENDING,
      createdAt: job.createdAt ?? nowIso(),
    };
    jobStore.set(job.jobId, record);
    return { success: true, data: record };
  },

  async claim(workerId, partitionKey) {
    const pending = Array.from(jobStore.values())
      .filter((j) => j.status === AiWorkerJobStatusEnum.PENDING)
      .filter((j) => !partitionKey || j.partitionKey === partitionKey)
      .sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority));

    const job = pending[0];
    if (!job) return { success: true, data: null };

    const claimed: AiWorkerJobRecord = {
      ...job,
      status: AiWorkerJobStatusEnum.CLAIMED,
      workerId,
      claimedAt: nowIso(),
    };
    jobStore.set(job.jobId, claimed);
    return { success: true, data: claimed };
  },

  async complete(jobId, result) {
    const job = jobStore.get(jobId);
    if (!job) {
      return {
        success: false,
        error: createServiceError(AiProcessingErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }
    jobStore.set(jobId, {
      ...job,
      status: AiWorkerJobStatusEnum.COMPLETED,
      completedAt: nowIso(),
      result,
    });
    return { success: true, data: undefined };
  },

  async fail(jobId, error) {
    const job = jobStore.get(jobId);
    if (!job) {
      return {
        success: false,
        error: createServiceError(AiProcessingErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const nextAttempt = job.attempt + 1;
    const status: AiWorkerJobStatus =
      nextAttempt >= job.maxAttempts
        ? AiWorkerJobStatusEnum.DEAD_LETTER
        : AiWorkerJobStatusEnum.FAILED;

    jobStore.set(jobId, {
      ...job,
      status,
      attempt: nextAttempt,
      error,
      completedAt: nowIso(),
    });
    return { success: true, data: undefined };
  },

  async retry(jobId) {
    const job = jobStore.get(jobId);
    if (!job) {
      return {
        success: false,
        error: createServiceError(AiProcessingErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const retried: AiWorkerJobRecord = {
      ...job,
      jobId: generateJobId(),
      status: AiWorkerJobStatusEnum.PENDING,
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

  async getStats() {
    const jobs = Array.from(jobStore.values());
    const stats: AiQueueStats = {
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
        case AiWorkerJobStatusEnum.PENDING:
          stats.pending++;
          break;
        case AiWorkerJobStatusEnum.CLAIMED:
        case AiWorkerJobStatusEnum.RUNNING:
          stats.running++;
          break;
        case AiWorkerJobStatusEnum.COMPLETED:
          stats.completed++;
          break;
        case AiWorkerJobStatusEnum.FAILED:
          stats.failed++;
          break;
        case AiWorkerJobStatusEnum.DEAD_LETTER:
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
};

export function createProcessResourceJob(
  input: AiProcessingInput,
  processingId: string,
  options?: AiProcessingOptions
): AiWorkerJob {
  return {
    jobId: generateJobId(),
    type: AiWorkerJobType.PROCESS_RESOURCE,
    resourceId: input.resourceId,
    processingId,
    partitionKey: computePartitionKey(input.resourceId),
    input,
    options,
    priority: (options?.priority as AiJobPriority) ?? AiJobPriorityEnum.NORMAL,
    attempt: 0,
    maxAttempts: options?.maxRetries ?? 3,
    scheduledAt: nowIso(),
    createdAt: nowIso(),
  };
}

export function createProcessingIdForJob(): string {
  return generateProcessingId();
}
