/**
 * AI Processing Engine — summary generation service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  AiSummaryRef,
  IAiSummaryService,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createAiSummaryService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IAiSummaryService {
  return {
    async generate(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<AiSummaryRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.SUMMARIZATION);

      await provider.complete({
        prompt: `Summarize: ${getTitle(context)}`,
        systemPrompt: `Generate concise educational summaries in ${context.detectedLanguage ?? "en-US"}.`,
      });

      const ref: AiSummaryRef = {
        summaryIds: [`sum_${context.processingId}`],
        count: 1,
        generatedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.SUMMARY_GENERATION,
        ref,
        provider,
        { startMs: start }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const aiSummaryService = createAiSummaryService();
