/**
 * AI Processing Engine — language detection service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  ILanguageDetectionService,
  LanguageDetectionRef,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getContentText } from "./utils/stage.helpers";

export function createLanguageDetectionService(
  providers: IAiProviderRegistry = aiProviderRegistry
): ILanguageDetectionService {
  return {
    async detect(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<LanguageDetectionRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.CLASSIFICATION);
      const hint =
        context.input.content?.languageHint ??
        context.input.learningResource.descriptor?.language ??
        "en";

      const ref: LanguageDetectionRef = {
        primaryLanguage: hint,
        detectedLanguages: [{ language: hint, confidence: 0.5 }],
        detectedAt: new Date().toISOString(),
      };

      await provider.complete({
        prompt: `Detect language: ${getContentText(context).slice(0, 200)}`,
        systemPrompt: "Detect document language.",
      });

      const stageResult = createStubStageResult(
        AiProcessingStage.LANGUAGE_DETECTION,
        ref,
        provider,
        { startMs: start, confidence: 0.5 }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const languageDetectionService = createLanguageDetectionService();
