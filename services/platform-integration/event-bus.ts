/**
 * Platform Integration Layer — typed event bus.
 */

import type {
  IPlatformEventBus,
  PlatformEvent,
  PlatformEventHandler,
  PlatformEventPayloadMap,
  PlatformEventType,
} from "@/types/platform-integration";

type HandlerEntry = {
  type?: PlatformEventType;
  handler: PlatformEventHandler;
};

export function createPlatformEventBus(): IPlatformEventBus {
  const handlers = new Set<HandlerEntry>();

  return {
    async publish(event: PlatformEvent): Promise<void> {
      const promises: Promise<void>[] = [];

      for (const entry of handlers) {
        if (entry.type && entry.type !== event.type) continue;
        const result = entry.handler(event);
        if (result instanceof Promise) {
          promises.push(result);
        }
      }

      await Promise.all(promises);
    },

    async publishTyped<T extends PlatformEventType>(
      type: T,
      base: Omit<PlatformEvent, "type" | "payload"> & {
        payload: PlatformEventPayloadMap[T];
      }
    ): Promise<void> {
      const event = { ...base, type } as PlatformEvent;
      await this.publish(event);
    },

    subscribe<T extends PlatformEventType>(
      type: T,
      handler: PlatformEventHandler<Extract<PlatformEvent, { type: T }>>
    ): () => void {
      const entry: HandlerEntry = {
        type,
        handler: handler as PlatformEventHandler,
      };
      handlers.add(entry);
      return () => handlers.delete(entry);
    },

    subscribeAll(handler: PlatformEventHandler): () => void {
      const entry: HandlerEntry = { handler };
      handlers.add(entry);
      return () => handlers.delete(entry);
    },

    clear(): void {
      handlers.clear();
    },
  };
}

export const platformEventBus = createPlatformEventBus();
