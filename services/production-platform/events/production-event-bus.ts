/**
 * Enterprise Production Readiness Platform — event bus.
 */

import type {
  IProductionEventBus,
  ProductionEvent,
  ProductionEventHandler,
  ProductionEventType,
} from "@/types/production-platform";

export function createProductionEventBus(): IProductionEventBus {
  const handlers = new Map<ProductionEventType, Set<ProductionEventHandler>>();

  return {
    async publish(event: ProductionEvent): Promise<void> {
      const typeHandlers = handlers.get(event.type);
      if (!typeHandlers) return;
      await Promise.all([...typeHandlers].map((h) => h(event)));
    },

    subscribe(type: ProductionEventType, handler: ProductionEventHandler): () => void {
      if (!handlers.has(type)) handlers.set(type, new Set());
      handlers.get(type)!.add(handler);
      return () => { handlers.get(type)?.delete(handler); };
    },

    unsubscribe(type: ProductionEventType, handler: ProductionEventHandler): void {
      handlers.get(type)?.delete(handler);
    },
  };
}

export const productionEventBus = createProductionEventBus();
