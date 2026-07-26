/**
 * Universal Upload Center — background worker pool.
 * Manages multiple workers polling a shared job queue.
 */

import type {
  IUploadJobQueue,
  IUploadPipelineService,
  IUploadWorkerPool,
  IUploadWorkerProcessor,
  WorkerPoolConfig,
} from "@/types/upload-center";
import { inMemoryUploadJobQueue } from "./queue/in-memory-upload.queue";
import { uploadPipelineService } from "./pipeline.service";
import { createUploadWorkerProcessor } from "./worker.processor";

export function createUploadWorkerPool(
  config: WorkerPoolConfig,
  pipeline: IUploadPipelineService = uploadPipelineService,
  jobQueue: IUploadJobQueue = inMemoryUploadJobQueue
): IUploadWorkerPool {
  const workers: IUploadWorkerProcessor[] = Array.from(
    { length: config.workerCount },
    (_, index) =>
      createUploadWorkerProcessor(`${config.poolId}-worker-${index}`, pipeline, jobQueue)
  );

  let running = false;
  let pollTimer: ReturnType<typeof setInterval> | undefined;

  return {
    poolId: config.poolId,
    workerCount: config.workerCount,

    async start(): Promise<void> {
      running = true;
      await Promise.all(workers.map((worker) => worker.start()));

      pollTimer = setInterval(() => {
        void this.poll();
      }, config.pollIntervalMs);
    },

    async stop(): Promise<void> {
      running = false;
      if (pollTimer) clearInterval(pollTimer);
      await Promise.all(workers.map((worker) => worker.stop()));
    },

    async poll(): Promise<void> {
      if (!running) return;

      for (const worker of workers) {
        const claimResult = await jobQueue.claim(worker.workerId, config.partitionKey);
        if (!claimResult.success || !claimResult.data) continue;

        const job = claimResult.data;
        await worker.processJob(job);
      }
    },

    getActiveWorkers(): string[] {
      return workers.map((worker) => worker.workerId);
    },
  };
}

export const defaultUploadWorkerPool = createUploadWorkerPool({
  poolId: "upload-center-default",
  workerCount: 2,
  pollIntervalMs: 5000,
});
