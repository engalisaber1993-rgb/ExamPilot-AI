/**
 * Marketplace AI processing adapter — enrichment contracts only, no AI implementation.
 */

import type {
  AiEnrichmentRequest,
  AiEnrichmentResult,
  IMarketplaceAiProcessingAdapter,
} from "@/types/marketplace-platform";
import { AiEnrichmentType, QualityScoreBand } from "@/types/marketplace-platform";

import { nowIso, success } from "../utils/marketplace.utils";

export function createMarketplaceAiProcessingAdapter(): IMarketplaceAiProcessingAdapter {
  return {
    async requestEnrichment(request: AiEnrichmentRequest) {
      const snapshot = {
        productId: request.productId,
        enrichmentTypes: request.enrichmentTypes,
        keywords: [],
        suggestedCategoryIds: [],
        suggestedTags: [],
        qualityScore: undefined,
        qualityBand: QualityScoreBand.UNRATED,
        generatedAt: nowIso(),
        metadata: { stub: true, note: "AI enrichment contract only — no implementation" },
      };

      const result: AiEnrichmentResult = {
        productId: request.productId,
        snapshot,
        completedTypes: [],
        failedTypes: request.enrichmentTypes,
      };

      return success(result);
    },

    async getQualityScore(productId) {
      void productId;
      void AiEnrichmentType.QUALITY_SCORE;
      return success(0);
    },
  };
}
