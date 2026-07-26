/**
 * AI Processing Engine — difficulty analysis service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  DifficultyAnalysisRef,
  IDifficultyAnalysisService,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getContentText } from "./utils/stage.helpers";

export function createDifficultyAnalysisService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IDifficultyAnalysisService {
  return {
    async analyze(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<DifficultyAnalysisRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.CLASSIFICATION);
      const textLength = getContentText(context).length;
      const score = Math.min(100, Math.round(textLength / 100));

      await provider.complete({
        prompt: "Analyze content difficulty.",
        systemPrompt: "Rate educational content difficulty.",
      });

      const ref: DifficultyAnalysisRef = {
        difficulty: score > 60 ? "advanced" : score > 30 ? "intermediate" : "beginner",
        score,
        factors: [
          { factor: "content_length", weight: 0.4 },
          { factor: "vocabulary", weight: 0.3 },
          { factor: "concept_density", weight: 0.3 },
        ],
        analyzedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.DIFFICULTY_ANALYSIS,
        ref,
        provider,
        { startMs: start, confidence: 0.45, quality: 45 }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const difficultyAnalysisService = createDifficultyAnalysisService();
