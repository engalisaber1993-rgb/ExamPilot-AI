/**
 * AI Processing Engine — background worker processor.
 */

import type {
  IAiProcessingJobQueue,
  IAiProcessingPipelineService,
  IAiProcessingWorkerProcessor,
  AiProcessingResult,
  AiProcessingServiceResult,
  AiWorkerJob,
} from "@/types/ai-processing-engine";
import { inMemoryAiProcessingJobQueue } from "./queue/in-memory-ai-processing.queue";
import { aiProcessingPipelineService } from "./pipeline.service";

export function createAiProcessingWorkerProcessor(
  workerId: string,
  pipeline: IAiProcessingPipelineService = aiProcessingPipelineService,
  jobQueue: IAiProcessingJobQueue = inMemoryAiProcessingJobQueue
): IAiProcessingWorkerProcessor {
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
      job: AiWorkerJob
    ): Promise<AiProcessingServiceResult<AiProcessingResult>> {
      if (!running) {
        return {
          success: false,
          error: {
            code: "WORKER_STOPPED",
            message: `Worker ${workerId} is not running`,
          },
        };
      }

      const result = await pipeline.process(job.input, job.options);

      if (result.success) {
        await jobQueue.complete(job.jobId, result.data);
      } else {
        await jobQueue.fail(job.jobId, result.error.message);
      }

      return result;
    },
  };
}

export const aiProcessingWorkerProcessor = createAiProcessingWorkerProcessor(
  `ai_worker_${Date.now()}`
);
