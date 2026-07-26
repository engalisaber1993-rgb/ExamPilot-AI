/**
 * AI Processing Engine — flashcard generation service.
 */

import type {
  AiFlashcardRef,
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  IAiFlashcardService,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createAiFlashcardService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IAiFlashcardService {
  return {
    async generate(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<AiFlashcardRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.TEXT_GENERATION);

      await provider.complete({
        prompt: `Generate flashcards for: ${getTitle(context)}`,
        systemPrompt: `Create Q&A flashcards from educational content. Write all flashcard content in ${context.detectedLanguage ?? "en-US"}.`,
      });

      const ref: AiFlashcardRef = {
        flashcardIds: [`fc_${context.processingId}_0`],
        count: 1,
        generatedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.FLASHCARD_GENERATION,
        ref,
        provider,
        { startMs: start }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const aiFlashcardService = createAiFlashcardService();
