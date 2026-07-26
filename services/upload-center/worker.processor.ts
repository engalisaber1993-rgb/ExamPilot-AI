/**
 * Universal Upload Center — background worker processor.
 * Claims jobs from queue and executes pipeline stages.
 */

import type {
  IUploadJobQueue,
  IUploadPipelineService,
  IUploadWorkerProcessor,
  UploadPipelineResult,
  UploadServiceResult,
  UploadWorkerJob,
} from "@/types/upload-center";
import { inMemoryUploadJobQueue } from "./queue/in-memory-upload.queue";
import { uploadPipelineService } from "./pipeline.service";

export function createUploadWorkerProcessor(
  workerId: string,
  pipeline: IUploadPipelineService = uploadPipelineService,
  jobQueue: IUploadJobQueue = inMemoryUploadJobQueue
): IUploadWorkerProcessor {
  let running = false;

  return {
    workerId,

    async start(): Promise<void> {
      running = true;
    },

    async stop(): Promise<void> {
      running = false;
    },

    async processJob(
      job: UploadWorkerJob
    ): Promise<UploadServiceResult<UploadPipelineResult>> {
      if (!running) {
        return {
          success: false,
          error: {
            code: "WORKER_STOPPED",
            message: `Worker ${workerId} is not running`,
          },
        };
      }

      const result = await pipeline.process(job.uploadId, job.options);

      if (result.success) {
        await jobQueue.complete(job.jobId, result.data);
      } else {
        await jobQueue.fail(job.jobId, result.error.message);
      }

      return result;
    },
  };
}

export const uploadWorkerProcessor = createUploadWorkerProcessor(
  `worker_${Date.now()}`
);
