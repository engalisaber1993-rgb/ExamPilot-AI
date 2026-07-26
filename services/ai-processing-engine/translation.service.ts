/**
 * AI Processing Engine — translation service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  AiTranslationRef,
  IAiTranslationService,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createAiTranslationService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IAiTranslationService {
  return {
    async translate(
      context: AiProcessingContext,
      targetLocales: string[]
    ): Promise<AiProcessingServiceResult<AiStageResult<AiTranslationRef[]>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.TRANSLATION);

      const refs: AiTranslationRef[] = [];

      for (const locale of targetLocales) {
        await provider.complete({
          prompt: `Translate to ${locale}: ${getTitle(context)}`,
          systemPrompt: "Translate educational content accurately.",
        });

        refs.push({
          locale,
          resourceId: `tr_${context.input.resourceId}_${locale}`,
          translatedAt: new Date().toISOString(),
        });
      }

      const stageResult = createStubStageResult(
        AiProcessingStage.TRANSLATION,
        refs,
        provider,
        {
          startMs: start,
          skipped: targetLocales.length === 0,
          skipReason:
            targetLocales.length === 0 ? "No target locales specified" : undefined,
          warnings:
            targetLocales.length === 0
              ? ["Translation skipped — no target locales"]
              : [`Translation stub for locales: ${targetLocales.join(", ")}`],
        }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const aiTranslationService = createAiTranslationService();
