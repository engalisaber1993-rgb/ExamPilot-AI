/**
 * AI Processing Engine — knowledge graph generation service.
 */

import type {
  AiKnowledgeGraphRef,
  AiProcessingContext,
  AiProcessingServiceResult,
  AiStageResult,
  IAiKnowledgeGraphService,
} from "@/types/ai-processing-engine";
import { AiModelCapability, AiProcessingStage } from "@/types/ai-processing-engine";
import type { IAiProviderRegistry } from "@/types/ai-processing-engine";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createAiKnowledgeGraphService(
  providers: IAiProviderRegistry = aiProviderRegistry
): IAiKnowledgeGraphService {
  return {
    async generate(
      context: AiProcessingContext
    ): Promise<AiProcessingServiceResult<AiStageResult<AiKnowledgeGraphRef>>> {
      const start = Date.now();
      const provider = providers.resolveForCapability(AiModelCapability.STRUCTURED_OUTPUT);

      await provider.complete({
        prompt: `Build knowledge graph for: ${getTitle(context)}`,
        systemPrompt: "Generate knowledge graph nodes and relations.",
        responseFormat: "json",
      });

      const ref: AiKnowledgeGraphRef = {
        graphId: `aikg_${context.input.resourceId}`,
        nodeCount: 0,
        relationCount: 0,
        createdAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.KNOWLEDGE_GRAPH,
        ref,
        provider,
        { startMs: start }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const aiKnowledgeGraphService = createAiKnowledgeGraphService();
