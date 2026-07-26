/**
 * Enterprise Live Dashboard — typed event bus.
 */

import type { DashboardEventTypeValue } from "@/types/dashboard/enums";
import type {
  DashboardEvent,
  DashboardEventHandler,
  DashboardEventPayloadMap,
  IDashboardEventBus,
} from "@/types/dashboard/events";

type HandlerEntry = {
  type?: DashboardEventTypeValue;
  handler: DashboardEventHandler;
};

export function createDashboardEventBus(): IDashboardEventBus {
  const handlers = new Set<HandlerEntry>();

  return {
    async publish(event: DashboardEvent): Promise<void> {
      const promises: Promise<void>[] = [];
      for (const entry of handlers) {
        if (entry.type && entry.type !== event.type) continue;
        const result = entry.handler(event);
        if (result instanceof Promise) promises.push(result);
      }
      await Promise.all(promises);
    },

    async publishTyped<T extends DashboardEventTypeValue>(
      type: T,
      base: Omit<DashboardEvent<T>, "type" | "payload"> & {
        payload: DashboardEventPayloadMap[T];
      }
    ): Promise<void> {
      await this.publish({ ...base, type } as DashboardEvent);
    },

    subscribe<T extends DashboardEventTypeValue>(
      type: T,
      handler: DashboardEventHandler<T>
    ): () => void {
      const entry: HandlerEntry = { type, handler: handler as DashboardEventHandler };
      handlers.add(entry);
      return () => handlers.delete(entry);
    },

    subscribeAll(handler: DashboardEventHandler): () => void {
      const entry: HandlerEntry = { handler };
      handlers.add(entry);
      return () => handlers.delete(entry);
    },

    clear(): void {
      handlers.clear();
    },
  };
}

export const dashboardEventBus = createDashboardEventBus();
