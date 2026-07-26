/**
 * Universal Upload Center — processing queue model builder.
 * Aggregates queue state for monitoring and worker routing.
 */

import type {
  IUploadJobQueue,
  JobListQuery,
  ProcessingQueueModel,
  StageProgressModel,
  UploadStageResult,
} from "@/types/upload-center";
import {
  ProcessingStatus,
  UploadPipelineStage,
  WorkerJobStatus as WorkerJobStatusEnum,
} from "@/types/upload-center";
import { inMemoryUploadJobQueue } from "./in-memory-upload.queue";
import { nowIso } from "../utils/upload.utils";

export async function buildProcessingQueueModel(
  partitionKey: string,
  queue: IUploadJobQueue = inMemoryUploadJobQueue
): Promise<ProcessingQueueModel> {
  const listResult = await queue.list?.({ partitionKey, limit: 1000 });
  const jobs = listResult?.success ? listResult.data.jobs : [];

  const pendingJobs = jobs.filter((job) => job.status === WorkerJobStatusEnum.PENDING);
  const runningJobs = jobs.filter(
    (job) =>
      job.status === WorkerJobStatusEnum.CLAIMED ||
      job.status === WorkerJobStatusEnum.RUNNING
  );
  const completedCount = jobs.filter(
    (job) => job.status === WorkerJobStatusEnum.COMPLETED
  ).length;
  const failedCount = jobs.filter(
    (job) => job.status === WorkerJobStatusEnum.FAILED
  ).length;
  const deadLetterCount = jobs.filter(
    (job) => job.status === WorkerJobStatusEnum.DEAD_LETTER
  ).length;

  return {
    partitionKey,
    pendingJobs,
    runningJobs,
    completedCount,
    failedCount,
    deadLetterCount,
    oldestPendingAt: pendingJobs[pendingJobs.length - 1]?.createdAt,
    updatedAt: nowIso(),
  };
}

export function buildStageProgressModel(
  uploadId: string,
  stages: UploadStageResult[],
  processingStatus: ProcessingStatus,
  currentStage?: UploadPipelineStage
): StageProgressModel {
  const completedStages = stages
    .filter((stage) => stage.success && !stage.skipped)
    .map((stage) => stage.stage);

  const failedStage = stages.find((stage) => !stage.success)?.stage;
  const stageDurationsMs = Object.fromEntries(
    stages.map((stage) => [stage.stage, stage.durationMs])
  ) as Partial<Record<UploadPipelineStage, number>>;

  const startedAt = stages[0]
    ? new Date(Date.now() - stages.reduce((sum, stage) => sum + stage.durationMs, 0)).toISOString()
    : nowIso();

  return {
    uploadId,
    currentStage:
      currentStage ?? stages[stages.length - 1]?.stage ?? UploadPipelineStage.UPLOAD,
    completedStages,
    failedStage,
    processingStatus,
    startedAt,
    updatedAt: nowIso(),
    stageDurationsMs,
  };
}

export async function listQueueJobs(
  query: JobListQuery,
  queue: IUploadJobQueue = inMemoryUploadJobQueue
) {
  if (!queue.list) {
    return { success: true as const, data: { jobs: [] } };
  }
  return queue.list(query);
}
