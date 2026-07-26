/**
 * Enterprise Marketplace Platform — moderation service.
 */

import type {
  IMarketplaceEventBus,
  IMarketplaceStore,
  IModerationEngine,
  IModerationService,
} from "@/types/marketplace-platform";
import {
  MarketplaceEventType,
  ModerationStatus,
} from "@/types/marketplace-platform";

import { createModerationItem } from "../factory/marketplace.factory";
import { generateEventId, notFound, nowIso, success } from "../utils/marketplace.utils";

type ModerationServiceDeps = {
  store: IMarketplaceStore;
  moderationEngine: IModerationEngine;
  eventBus?: IMarketplaceEventBus;
};

export function createModerationService(deps: ModerationServiceDeps): IModerationService {
  const { store, moderationEngine, eventBus } = deps;

  return {
    async enqueue(input) {
      const item = createModerationItem({
        ...input,
        priority: input.priority ?? moderationEngine.computePriority(input.entityType, input.reason),
      });

      const saved = await store.moderation.save(item);

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.MODERATION_QUEUED,
        timestamp: nowIso(),
        itemId: saved.id,
        entityType: saved.entityType,
        entityId: saved.entityId,
      });

      return success(saved);
    },

    async assign(itemId, moderatorId) {
      const item = await store.moderation.findById(itemId);
      if (!item) return notFound("ModerationItem", itemId);

      return success(
        await store.moderation.save({
          ...item,
          assignedTo: moderatorId,
          status: ModerationStatus.IN_REVIEW,
          updatedAt: nowIso(),
        })
      );
    },

    async approve(itemId, moderatorId, notes) {
      const item = await store.moderation.findById(itemId);
      if (!item) return notFound("ModerationItem", itemId);

      const updated = await store.moderation.save({
        ...item,
        status: ModerationStatus.APPROVED,
        resolvedBy: moderatorId,
        resolvedAt: nowIso(),
        resolutionNotes: notes,
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.MODERATION_RESOLVED,
        timestamp: nowIso(),
        itemId,
        status: ModerationStatus.APPROVED,
      });

      return success(updated);
    },

    async reject(itemId, moderatorId, notes) {
      const item = await store.moderation.findById(itemId);
      if (!item) return notFound("ModerationItem", itemId);

      const updated = await store.moderation.save({
        ...item,
        status: ModerationStatus.REJECTED,
        resolvedBy: moderatorId,
        resolvedAt: nowIso(),
        resolutionNotes: notes,
        updatedAt: nowIso(),
      });

      await eventBus?.publish({
        eventId: generateEventId(),
        type: MarketplaceEventType.MODERATION_RESOLVED,
        timestamp: nowIso(),
        itemId,
        status: ModerationStatus.REJECTED,
      });

      return success(updated);
    },

    async list(query) {
      return success(await store.moderation.list(query));
    },
  };
}
