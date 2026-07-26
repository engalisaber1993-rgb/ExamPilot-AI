/**
 * Enterprise Live Dashboard — event types.
 */

import type { DashboardEventTypeValue, WidgetIdValue } from "./enums";
import type { LiveDashboardSnapshot } from "./models";
import type { DashboardServiceError } from "./result";

export type DashboardEventPayloadMap = {
  "snapshot.loaded": { snapshot: LiveDashboardSnapshot };
  "snapshot.refreshed": { snapshot: LiveDashboardSnapshot };
  "widget.loading": { widgetId: WidgetIdValue };
  "widget.loaded": { widgetId: WidgetIdValue; data: unknown };
  "widget.error": { widgetId: WidgetIdValue; error: DashboardServiceError };
  "widget.refresh": { widgetId: WidgetIdValue };
  "live.update": { widgetId?: WidgetIdValue; timestamp: string };
};

export type DashboardEvent<T extends DashboardEventTypeValue = DashboardEventTypeValue> = {
  type: T;
  timestamp: string;
  userId: string;
  payload: DashboardEventPayloadMap[T];
};

export type DashboardEventHandler<
  T extends DashboardEventTypeValue = DashboardEventTypeValue,
> = (event: DashboardEvent<T>) => void | Promise<void>;

export type IDashboardEventBus = {
  publish(event: DashboardEvent): Promise<void>;
  publishTyped<T extends DashboardEventTypeValue>(
    type: T,
    base: Omit<DashboardEvent<T>, "type" | "payload"> & {
      payload: DashboardEventPayloadMap[T];
    }
  ): Promise<void>;
  subscribe<T extends DashboardEventTypeValue>(
    type: T,
    handler: DashboardEventHandler<T>
  ): () => void;
  subscribeAll(handler: DashboardEventHandler): () => void;
  clear(): void;
};
