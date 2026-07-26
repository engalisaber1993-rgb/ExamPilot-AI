/**
 * AI Processing Engine — Prisma-backed job queue.
 */

import { Prisma } from "@/lib/generated/prisma";
import { prisma } from "@/lib/db/prisma";
import type {
  AiJobListQuery,
  AiJobListResult,
  AiJobPriority,
  AiProcessingServiceResult,
  AiQueueStats,
  AiWorkerJob,
  AiWorkerJobRecord,
  AiWorkerJobStatus,
  IAiProcessingJobQueue,
} from "@/types/ai-processing-engine";
import {
  AiJobPriority as AiJobPriorityEnum,
  AiProcessingErrorCode,
  AiWorkerJobStatus as AiWorkerJobStatusEnum,
} from "@/types/ai-processing-engine";
import {
  createServiceError,
  generateJobId,
  nowIso,
} from "@/services/ai-processing-engine/utils/ai-processing.utils";

import { parsePayload, asJsonValue, asNullableJsonValue } from "../base/utils";

const QUEUE_NAME = "ai-processing";

function priorityWeight(priority: AiJobPriority): number {
  const weights: Record<AiJobPriority, number> = {
    [AiJobPriorityEnum.CRITICAL]: 4,
    [AiJobPriorityEnum.HIGH]: 3,
    [AiJobPriorityEnum.NORMAL]: 2,
    [AiJobPriorityEnum.LOW]: 1,
  };
  return weights[priority] ?? 2;
}

function toJobRecord(payload: Prisma.JsonValue): AiWorkerJobRecord {
  return parsePayload<AiWorkerJobRecord>(payload);
}

async function persistJob(record: AiWorkerJobRecord): Promise<void> {
  await prisma.jobQueueEntry.upsert({
    where: {
      queueName_jobId: {
        queueName: QUEUE_NAME,
        jobId: record.jobId,
      },
    },
    create: {
      queueName: QUEUE_NAME,
      jobId: record.jobId,
      status: record.status,
      priority: priorityWeight(record.priority),
      payload: asJsonValue(record),
      attempts: record.attempt,
      maxAttempts: record.maxAttempts,
      scheduledAt: new Date(record.scheduledAt),
      startedAt: record.claimedAt ? new Date(record.claimedAt) : null,
      completedAt: record.completedAt ? new Date(record.completedAt) : null,
      error: record.error ?? null,
      result:
        record.result !== undefined ? asNullableJsonValue(record.result) : undefined,
    },
    update: {
      status: record.status,
      priority: priorityWeight(record.priority),
      payload: asJsonValue(record),
      attempts: record.attempt,
      maxAttempts: record.maxAttempts,
      scheduledAt: new Date(record.scheduledAt),
      startedAt: record.claimedAt ? new Date(record.claimedAt) : null,
      completedAt: record.completedAt ? new Date(record.completedAt) : null,
      error: record.error ?? null,
      result:
        record.result !== undefined ? asNullableJsonValue(record.result) : Prisma.JsonNull,
      deletedAt: null,
    },
  });
}

async function loadAllJobs(): Promise<AiWorkerJobRecord[]> {
  const rows = await prisma.jobQueueEntry.findMany({
    where: { queueName: QUEUE_NAME, deletedAt: null },
    orderBy: [{ priority: "desc" }, { scheduledAt: "asc" }],
  });
  return rows.map((row: { payload: Prisma.JsonValue }) => toJobRecord(row.payload));
}

function buildStats(jobs: AiWorkerJobRecord[]): AiQueueStats {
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

  return stats;
}

export const prismaAiProcessingJobQueue: IAiProcessingJobQueue = {
  async enqueue(job: AiWorkerJob): Promise<AiProcessingServiceResult<AiWorkerJobRecord>> {
    const record: AiWorkerJobRecord = {
      ...job,
      status: AiWorkerJobStatusEnum.PENDING,
      createdAt: job.createdAt ?? nowIso(),
    };
    await persistJob(record);
    return { success: true, data: record };
  },

  async claim(workerId, partitionKey) {
    const pending = (await loadAllJobs())
      .filter((job) => job.status === AiWorkerJobStatusEnum.PENDING)
      .filter((job) => !partitionKey || job.partitionKey === partitionKey)
      .sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority));

    const job = pending[0];
    if (!job) return { success: true, data: null };

    const claimed: AiWorkerJobRecord = {
      ...job,
      status: AiWorkerJobStatusEnum.CLAIMED,
      workerId,
      claimedAt: nowIso(),
    };
    await persistJob(claimed);
    return { success: true, data: claimed };
  },

  async complete(jobId, result) {
    const row = await prisma.jobQueueEntry.findFirst({
      where: { queueName: QUEUE_NAME, jobId, deletedAt: null },
    });
    if (!row) {
      return {
        success: false,
        error: createServiceError(AiProcessingErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const job = toJobRecord(row.payload);
    const completed: AiWorkerJobRecord = {
      ...job,
      status: AiWorkerJobStatusEnum.COMPLETED,
      completedAt: nowIso(),
      result,
    };
    await persistJob(completed);
    return { success: true, data: undefined };
  },

  async fail(jobId, error) {
    const row = await prisma.jobQueueEntry.findFirst({
      where: { queueName: QUEUE_NAME, jobId, deletedAt: null },
    });
    if (!row) {
      return {
        success: false,
        error: createServiceError(AiProcessingErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const job = toJobRecord(row.payload);
    const nextAttempt = job.attempt + 1;
    const status: AiWorkerJobStatus =
      nextAttempt >= job.maxAttempts
        ? AiWorkerJobStatusEnum.DEAD_LETTER
        : AiWorkerJobStatusEnum.FAILED;

    const failed: AiWorkerJobRecord = {
      ...job,
      status,
      attempt: nextAttempt,
      error,
      completedAt: nowIso(),
    };
    await persistJob(failed);
    return { success: true, data: undefined };
  },

  async retry(jobId) {
    const row = await prisma.jobQueueEntry.findFirst({
      where: { queueName: QUEUE_NAME, jobId, deletedAt: null },
    });
    if (!row) {
      return {
        success: false,
        error: createServiceError(AiProcessingErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const job = toJobRecord(row.payload);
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
    await persistJob(retried);
    return { success: true, data: retried };
  },

  async getStats() {
    return { success: true, data: buildStats(await loadAllJobs()) };
  },

  async list(query: AiJobListQuery): Promise<AiProcessingServiceResult<AiJobListResult>> {
    let jobs = await loadAllJobs();

    if (query.status) {
      jobs = jobs.filter((job) => job.status === query.status);
    }
    if (query.resourceId) {
      jobs = jobs.filter((job) => job.resourceId === query.resourceId);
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
};
