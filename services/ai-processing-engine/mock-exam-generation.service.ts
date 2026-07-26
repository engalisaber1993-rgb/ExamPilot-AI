/**
 * AI Processing Engine — mock exam generation service.
 */

import type {
  AiMockExamRef,
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  IAiMockExamService,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createAiMockExamService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IAiMockExamService {
  return {
    async generate(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<AiMockExamRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(
        AiModelCapability.QUESTION_ANSWERING
      );

      await provider.complete({
        prompt: `Generate mock exam for: ${getTitle(context)}`,
        systemPrompt: `Assemble a mock exam from generated questions. Write all content in ${context.detectedLanguage ?? "en-US"}.`,
      });

      const ref: AiMockExamRef = {
        mockExamIds: [`me_${context.processingId}`],
        count: 1,
        generatedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.MOCK_EXAM_GENERATION,
        ref,
        provider,
        { startMs: start }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const aiMockExamService = createAiMockExamService();
