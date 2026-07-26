/**
 * AI Processing Engine — high-level facade.
 * Receives a Learning Resource and orchestrates all AI processing.
 */

import type {
  AiProcessingInput,
  AiProcessingOptions,
  AiProcessingResult,
  AiProcessingServiceResult,
  IAiProcessingEngine,
  IAiProcessingPipelineService,
  IAiProcessingStore,
  ProcessingHistoryEntry,
  ProcessingVersionRecord,
} from "@/types/ai-processing-engine";
import { aiProcessingPipelineService } from "./pipeline.service";
import { prismaAiProcessingStore } from "@/lib/repositories/default-stores";

export function createAiProcessingEngine(
  pipeline: IAiProcessingPipelineService = aiProcessingPipelineService,
  store: IAiProcessingStore = prismaAiProcessingStore
): IAiProcessingEngine {
  return {
    async process(
      input: AiProcessingInput,
      options?: AiProcessingOptions
    ): Promise<AiProcessingServiceResult<AiProcessingResult>> {
      return pipeline.process(input, options);
    },

    async enqueue(
      input: AiProcessingInput,
      options?: AiProcessingOptions
    ): Promise<AiProcessingServiceResult<{ processingId: string; jobId: string }>> {
      const result = await pipeline.enqueue(input, options);
      if (!result.success) return result as AiProcessingServiceResult<{ processingId: string; jobId: string }>;
      return {
        success: true,
        data: {
          processingId: result.data.processingId,
          jobId: result.data.jobId,
        },
      };
    },

    async getHistory(
      resourceId: string
    ): Promise<AiProcessingServiceResult<ProcessingHistoryEntry[]>> {
      const result = await store.listHistory({ resourceId });
      if (!result.success) return result as AiProcessingServiceResult<ProcessingHistoryEntry[]>;
      return { success: true, data: result.data.entries };
    },

    async getLatestVersion(
      resourceId: string
    ): Promise<AiProcessingServiceResult<ProcessingVersionRecord | null>> {
      return store.findLatestVersion(resourceId);
    },
  };
}

export const aiProcessingEngine = createAiProcessingEngine();
