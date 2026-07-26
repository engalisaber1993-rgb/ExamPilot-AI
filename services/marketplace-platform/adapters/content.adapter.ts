/**
 * Marketplace content adapter — contract bridge to content engine.
 */

import type {
  ContentResourceRef,
  IMarketplaceContentAdapter,
} from "@/types/marketplace-platform";
import { MarketplaceErrorCode } from "@/types/marketplace-platform";

import { failure, success } from "../utils/marketplace.utils";

export function createMarketplaceContentAdapter(): IMarketplaceContentAdapter {
  return {
    async resolveResource(ref) {
      if (!ref.resourceId) {
        return failure({
          code: MarketplaceErrorCode.VALIDATION_FAILED,
          message: "Resource ID is required",
        });
      }

      return success({
        id: ref.resourceId,
        importId: ref.resourceId,
        payload: {
          type: "summary",
          data: { id: ref.resourceId, title: ref.resourceId },
        },
        metadata: {
          id: ref.resourceId,
          title: ref.resourceId,
          source: "upload",
          language: "en",
          visibility: "private",
          educationContext: "professional",
          programId: "marketplace",
          programName: "Marketplace",
          tags: [],
          status: "published",
          importedAt: new Date().toISOString(),
        },
        visibility: "private",
        outputTargets: [],
        version: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      } as unknown as import("@/types/content").LearningResource);
    },

    async validateResourceRef(ref: ContentResourceRef) {
      if (!ref.resourceId?.trim()) {
        return failure({
          code: MarketplaceErrorCode.VALIDATION_FAILED,
          message: "Invalid content resource reference",
        });
      }
      return success(undefined as void);
    },
  };
}
