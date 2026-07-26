/**
 * AI Processing Engine — question generation service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiQuestionRef,
  AiStageResult,
  IAiQuestionService,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createAiQuestionService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IAiQuestionService {
  return {
    async generate(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<AiQuestionRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(
        AiModelCapability.QUESTION_ANSWERING
      );

      await provider.complete({
        prompt: `Generate assessment questions for: ${getTitle(context)}`,
        systemPrompt: "Create multiple-choice questions from content.",
        responseFormat: "json",
      });

      const ref: AiQuestionRef = {
        questionIds: [`q_${context.processingId}_0`],
        count: 1,
        generatedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.QUESTION_GENERATION,
        ref,
        provider,
        { startMs: start }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const aiQuestionService = createAiQuestionService();
