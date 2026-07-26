/**
 * Enterprise Marketplace Platform — verification service.
 */

import type {
  IMarketplaceEventBus,
  IMarketplaceStore,
  IVerificationService,
} from "@/types/marketplace-platform";
import {
  MarketplaceEventType,
  VerificationStatus,
} from "@/types/marketplace-platform";

import { createVerificationRequest } from "../factory/marketplace.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/marketplace.utils";

type VerificationServiceDeps = {
  store: IMarketplaceStore;
  eventBus?: IMarketplaceEventBus;
};

export function createVerificationService(deps: VerificationServiceDeps): IVerificationService {
  const { store, eventBus } = deps;

  return {
    async request(input) {
      const request = createVerificationRequest(input);
      return success(await store.verification.save(request));
    },

    async approve(requestId, reviewerId) {
      const request = await store.verification.findById(requestId);
      if (!request) return notFound("VerificationRequest", requestId);

      const updated = await store.verification.save({
        ...request,
        status: VerificationStatus.VERIFIED,
        reviewedBy: reviewerId,
        reviewedAt: nowIso(),
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.VERIFICATION_COMPLETED,
        timestamp: nowIso(),
        requestId,
        entityType: updated.entityType,
        entityId: updated.entityId,
        status: VerificationStatus.VERIFIED,
      });

      return success(updated);
    },

    async reject(requestId, reviewerId, notes) {
      const request = await store.verification.findById(requestId);
      if (!request) return notFound("VerificationRequest", requestId);

      const updated = await store.verification.save({
        ...request,
        status: VerificationStatus.REJECTED,
        reviewedBy: reviewerId,
        reviewedAt: nowIso(),
        notes,
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.VERIFICATION_COMPLETED,
        timestamp: nowIso(),
        requestId,
        entityType: updated.entityType,
        entityId: updated.entityId,
        status: VerificationStatus.REJECTED,
      });

      return success(updated);
    },

    async list(query) {
      return success(await store.verification.list(query));
    },
  };
}
