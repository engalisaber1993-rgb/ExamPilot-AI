/**
 * Enterprise Learning Community Platform — event bus.
 */

import type {
  CommunityEvent,
  CommunityEventHandler,
  CommunityEventType,
  ICommunityEventBus,
} from "@/types/community-platform";

export function createCommunityEventBus(): ICommunityEventBus {
  const handlers = new Map<CommunityEventType, Set<CommunityEventHandler>>();

  return {
    async publish(event: CommunityEvent): Promise<void> {
      const typeHandlers = handlers.get(event.type);
      if (!typeHandlers) return;

      await Promise.all(Array.from(typeHandlers).map(async (handler) => handler(event)));
    },

    subscribe(type: CommunityEventType, handler: CommunityEventHandler): () => void {
      if (!handlers.has(type)) handlers.set(type, new Set());
      handlers.get(type)!.add(handler);
      return () => handlers.get(type)?.delete(handler);
    },
  };
}

export const communityEventBus = createCommunityEventBus();
