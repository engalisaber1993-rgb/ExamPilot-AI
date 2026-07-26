/**
 * AI Processing Engine — topic detection service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  ITopicDetectionService,
  TopicDetectionRef,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createTopicDetectionService(
  providers: IAiProviderRegistry = aiProviderRegistry
): ITopicDetectionService {
  return {
    async detectTopics(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<TopicDetectionRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.CLASSIFICATION);

      await provider.complete({
        prompt: `Detect topics in: ${getTitle(context)}`,
        systemPrompt: "Extract educational topics.",
      });

      const ref: TopicDetectionRef = {
        topicIds: [`topic_${context.processingId}_0`],
        topics: [
          {
            id: `topic_${context.processingId}_0`,
            label: getTitle(context),
            confidence: 0.5,
          },
        ],
        detectedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.TOPIC_DETECTION,
        ref,
        provider,
        { startMs: start }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const topicDetectionService = createTopicDetectionService();
