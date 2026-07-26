/**
 * AI Processing Engine — study plan generation service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  AiStudyPlanRef,
  IAiStudyPlanService,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createAiStudyPlanService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IAiStudyPlanService {
  return {
    async generate(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<AiStudyPlanRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.TEXT_GENERATION);

      await provider.complete({
        prompt: `Generate study plan for: ${getTitle(context)}`,
        systemPrompt: "Create a structured study plan from content.",
      });

      const ref: AiStudyPlanRef = {
        studyPlanIds: [`sp_${context.processingId}`],
        count: 1,
        generatedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.STUDY_PLAN_GENERATION,
        ref,
        provider,
        { startMs: start }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const aiStudyPlanService = createAiStudyPlanService();
