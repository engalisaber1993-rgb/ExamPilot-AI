/**
 * Enterprise Billing Platform — event bus for billing lifecycle events.
 */

import type {
  BillingEvent,
  BillingEventHandler,
  BillingEventType,
  IBillingEventBus,
} from "@/types/billing-platform";

export function createBillingEventBus(): IBillingEventBus {
  const handlers = new Map<BillingEventType, Set<BillingEventHandler>>();

  return {
    async publish(event: BillingEvent): Promise<void> {
      const typeHandlers = handlers.get(event.type);
      if (!typeHandlers) return;

      await Promise.all(
        Array.from(typeHandlers).map(async (handler) => {
          await handler(event);
        })
      );
    },

    subscribe(type: BillingEventType, handler: BillingEventHandler): () => void {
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

export const billingEventBus = createBillingEventBus();
