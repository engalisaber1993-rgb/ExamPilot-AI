/**
 * AI Processing Engine — publishing service.
 */

import type {
  AiProcessingContext,
  AiProcessingServiceResult,
  AiPublishingRef,
  AiStageResult,
  IAiPublishingService,
} from "@/types/ai-processing-engine";
import { AiProcessingStage } from "@/types/ai-processing-engine";
import type { UploadLearningResource } from "@/types/upload-center";
import { aiProviderRegistry } from "./providers/provider.registry";
import { createStubStageResult, getTitle } from "./utils/stage.helpers";

export function createAiPublishingService(): IAiPublishingService {
  return {
    async publish(
      context: AiProcessingContext,
      resource: UploadLearningResource
    ): Promise<AiProcessingServiceResult<AiStageResult<AiPublishingRef>>> {
      const start = Date.now();
      const provider = aiProviderRegistry.getDefault();
      const title = getTitle(context);
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");

      const ref: AiPublishingRef = {
        publishedResourceId: `pub_${resource.id}`,
        slug: slug || `resource-${resource.id}`,
        publishedAt: new Date().toISOString(),
      };

      const stageResult = createStubStageResult(
        AiProcessingStage.PUBLISHING,
        ref,
        provider,
        {
          startMs: start,
          skipped: false,
          skipReason: undefined,
          warnings: ["Publishing stub — platform integration pending"],
        }
      );

      return { success: true, data: stageResult };
    },
  };
}

export const aiPublishingService = createAiPublishingService();
