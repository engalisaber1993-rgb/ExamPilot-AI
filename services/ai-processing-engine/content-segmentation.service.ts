/**
 * AI Processing Engine — content segmentation service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  ContentSegmentationRef,
  IContentSegmentationService,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getContentText } from "./utils/stage.helpers";

export function createContentSegmentationService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IContentSegmentationService {
  return {
    async segment(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<ContentSegmentationRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.CLASSIFICATION);
      const text = getContentText(context);
      const segmentCount = Math.max(1, Math.ceil(text.length / 2000));

      await provider.complete({
        prompt: `Segment content into ${segmentCount} parts.`,
        systemPrompt: "Segment educational content.",
      });

      const segmentIds = Array.from(
        { length: segmentCount },
        (_, i) => `seg_${context.processingId}_${i}`
      );

      const ref: ContentSegmentationRef = {
        segmentIds,
        segmentCount,
        segmentedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.CONTENT_SEGMENTATION,
        ref,
        provider,
        { startMs: start }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const contentSegmentationService = createContentSegmentationService();
