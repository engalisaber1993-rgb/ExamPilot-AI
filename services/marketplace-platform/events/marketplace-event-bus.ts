/**
 * Enterprise Marketplace Platform — event bus.
 */

import type {
  IMarketplaceEventBus,
  MarketplaceEvent,
  MarketplaceEventHandler,
  MarketplaceEventType,
} from "@/types/marketplace-platform";

export function createMarketplaceEventBus(): IMarketplaceEventBus {
  const handlers = new Map<MarketplaceEventType, Set<MarketplaceEventHandler>>();

  return {
    async publish(event: MarketplaceEvent): Promise<void> {
      const typeHandlers = handlers.get(event.type);
      if (!typeHandlers) return;

      await Promise.all(
        Array.from(typeHandlers).map(async (handler) => {
          await handler(event);
        })
      );
    },

    subscribe(type: MarketplaceEventType, handler: MarketplaceEventHandler): () => void {
      if (!handlers.has(type)) {
        handlers.set(type, new Set());
      }
      handlers.get(type)!.add(handler);

      return () => {
        handlers.get(type)?.delete(handler);
      };
    },
  };
}

export const marketplaceEventBus = createMarketplaceEventBus();
