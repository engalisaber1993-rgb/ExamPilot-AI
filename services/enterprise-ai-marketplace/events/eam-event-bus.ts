/**
 * Enterprise AI Marketplace — event bus.
 */

import type { EamEvent, EamEventHandler, IEamEventBus } from "@/types/enterprise-ai-marketplace";

export function createEamEventBus(): IEamEventBus {
  const handlers = new Set<EamEventHandler>();

  return {
    async publish(event: EamEvent) {
      await Promise.all([...handlers].map((handler) => handler(event)));
    },
    subscribe(handler: EamEventHandler) {
      handlers.add(handler);
      return () => handlers.delete(handler);
    },
  };
}

export const eamEventBus = createEamEventBus();
