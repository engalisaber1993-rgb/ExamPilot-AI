/**
 * Student Onboarding & Learning Journey — internal typed event bus.
 */

import type {
  IOnboardingEventBus,
  OnboardingEvent,
  OnboardingEventHandler,
  OnboardingEventPayloadMap,
  OnboardingEventType,
} from "@/types/student-onboarding";

type HandlerEntry = {
  type?: OnboardingEventType;
  handler: OnboardingEventHandler;
};

export function createOnboardingEventBus(): IOnboardingEventBus {
  const handlers = new Set<HandlerEntry>();

  return {
    async publish(event) {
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

    async publishTyped(type, base) {
      const event = { ...base, type } as OnboardingEvent;
      await this.publish(event);
    },

    subscribe(type, handler) {
      const entry: HandlerEntry = {
        type,
        handler: handler as OnboardingEventHandler,
      };
      handlers.add(entry);
      return () => handlers.delete(entry);
    },

    subscribeAll(handler) {
      const entry: HandlerEntry = { handler };
      handlers.add(entry);
      return () => handlers.delete(entry);
    },

    clear() {
      handlers.clear();
    },
  };
}

export const onboardingEventBus = createOnboardingEventBus();
