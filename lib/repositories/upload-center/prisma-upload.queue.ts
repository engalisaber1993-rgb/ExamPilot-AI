/**
 * Universal Upload Center — Prisma-backed job queue.
 */

import { Prisma } from "@/lib/generated/prisma";
import { prisma } from "@/lib/db/prisma";
import type {
  IUploadJobQueue,
  JobListQuery,
  JobListResult,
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
} from "@/types/upload-center";
import {
  createServiceError,
  generateJobId,
  nowIso,
} from "@/services/upload-center/utils/upload.utils";

import { parsePayload, asJsonValue, asNullableJsonValue } from "../base/utils";

const QUEUE_NAME = "upload-center";

function priorityWeight(priority: JobPriority): number {
  const weights: Record<JobPriority, number> = {
    [JobPriorityEnum.CRITICAL]: 4,
    [JobPriorityEnum.HIGH]: 3,
    [JobPriorityEnum.NORMAL]: 2,
    [JobPriorityEnum.LOW]: 1,
  };
  return weights[priority] ?? 2;
}

function toJobRecord(payload: Prisma.JsonValue): UploadWorkerJobRecord {
  return parsePayload<UploadWorkerJobRecord>(payload);
}

async function persistJob(record: UploadWorkerJobRecord): Promise<void> {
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

async function loadAllJobs(): Promise<UploadWorkerJobRecord[]> {
  const rows = await prisma.jobQueueEntry.findMany({
    where: { queueName: QUEUE_NAME, deletedAt: null },
    orderBy: [{ priority: "desc" }, { scheduledAt: "asc" }],
  });
  return rows.map((row: { payload: Prisma.JsonValue }) => toJobRecord(row.payload));
}

function buildStats(jobs: UploadWorkerJobRecord[]): QueueStats {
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

  return stats;
}

export const prismaUploadJobQueue: IUploadJobQueue = {
  async enqueue(job): Promise<UploadServiceResult<UploadWorkerJobRecord>> {
    const record: UploadWorkerJobRecord = {
      ...job,
      status: WorkerJobStatusEnum.PENDING,
      createdAt: job.createdAt ?? nowIso(),
    };
    await persistJob(record);
    return { success: true, data: record };
  },

  async claim(workerId, partitionKey) {
    const pending = (await loadAllJobs())
      .filter((job) => job.status === WorkerJobStatusEnum.PENDING)
      .filter((job) => !partitionKey || job.partitionKey === partitionKey)
      .sort((a, b) => priorityWeight(b.priority) - priorityWeight(a.priority));

    const job = pending[0];
    if (!job) return { success: true, data: null };

    const claimed: UploadWorkerJobRecord = {
      ...job,
      status: WorkerJobStatusEnum.CLAIMED,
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
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const job = toJobRecord(row.payload);
    const completed: UploadWorkerJobRecord = {
      ...job,
      status: WorkerJobStatusEnum.COMPLETED,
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
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const job = toJobRecord(row.payload);
    const nextAttempt = job.attempt + 1;
    const status: WorkerJobStatus =
      nextAttempt >= job.maxAttempts
        ? WorkerJobStatusEnum.DEAD_LETTER
        : WorkerJobStatusEnum.FAILED;

    const failed: UploadWorkerJobRecord = {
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
        error: createServiceError(UploadErrorCode.NOT_FOUND, `Job ${jobId} not found`),
      };
    }

    const job = toJobRecord(row.payload);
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
    await persistJob(retried);
    return { success: true, data: retried };
  },

  async getStats() {
    return { success: true, data: buildStats(await loadAllJobs()) };
  },

  async list(query: JobListQuery): Promise<UploadServiceResult<JobListResult>> {
    let jobs = await loadAllJobs();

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
};
