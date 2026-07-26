/**
 * Universal Upload Center — knowledge graph service.
 * Builds knowledge graph from parsed content (interface only).
 */

import type {
  IKnowledgeGraphService,
  KnowledgeGraphRef,
  ParsedUploadDocument,
  UploadPipelineContext,
  UploadServiceResult,
  UploadStageResult,
} from "@/types/upload-center";
import { UploadPipelineStage } from "@/types/upload-center";

export function createKnowledgeGraphService(): IKnowledgeGraphService {
  return {
    async build(
      context: UploadPipelineContext,
      _parsed: ParsedUploadDocument
    ): Promise<UploadServiceResult<UploadStageResult<KnowledgeGraphRef>>> {
      const start = Date.now();

      const ref: KnowledgeGraphRef = {
        graphId: `kg_${context.uploadId}`,
        nodeCount: 0,
        relationCount: 0,
        createdAt: new Date().toISOString(),
      };

      const stageResult: UploadStageResult<KnowledgeGraphRef> = {
        stage: UploadPipelineStage.KNOWLEDGE_GRAPH,
        success: true,
        data: ref,
        errors: [],
        warnings: ["Knowledge graph stub — graph builder not yet implemented"],
        durationMs: Date.now() - start,
        skipped: true,
        skipReason: "Knowledge graph builder not yet implemented",
      };

      return { success: true, data: stageResult };
    },
  };
}

export const knowledgeGraphService = createKnowledgeGraphService();
