/**
 * AI Processing Engine — keyword extraction service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  IKeywordExtractionService,
  KeywordExtractionRef,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createKeywordExtractionService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IKeywordExtractionService {
  return {
    async extract(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<KeywordExtractionRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.CLASSIFICATION);
      const title = getTitle(context);

      await provider.complete({
        prompt: `Extract keywords from: ${title}`,
        systemPrompt: "Extract searchable keywords.",
      });

      const keywords = title
        .toLowerCase()
        .split(/\s+/)
        .filter((w) => w.length > 3)
        .slice(0, 5);

      const ref: KeywordExtractionRef = {
        keywords: keywords.length > 0 ? keywords : ["learning", "resource"],
        keywordIds: keywords.map((_, i) => `kw_${context.processingId}_${i}`),
        extractedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.KEYWORD_EXTRACTION,
        ref,
        provider,
        { startMs: start }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const keywordExtractionService = createKeywordExtractionService();
