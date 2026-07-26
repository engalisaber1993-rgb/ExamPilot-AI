/**
 * Enterprise Live Dashboard — widget registry.
 * Central catalog of all dashboard widget definitions.
 */

import type {
  IWidgetRegistry,
  WidgetDefinition,
  WidgetIdValue,
} from "@/types/dashboard/widgets";
import { WIDGET_DEFINITIONS } from "./widget.definitions";

export function createWidgetRegistry(
  definitions: WidgetDefinition[] = WIDGET_DEFINITIONS
): IWidgetRegistry {
  const registry = new Map<WidgetIdValue, WidgetDefinition>();

  for (const def of definitions) {
    registry.set(def.id, def);
  }

  return {
    register(definition) {
      registry.set(definition.id, definition as unknown as WidgetDefinition);
    },

    get(id) {
      return registry.get(id) as WidgetDefinition<typeof id> | undefined;
    },

    getAll() {
      return Array.from(registry.values());
    },

    getByCategory(category) {
      return Array.from(registry.values()).filter((d) => d.category === category);
    },

    has(id) {
      return registry.has(id);
    },
  };
}

export const widgetRegistry = createWidgetRegistry();

export { WIDGET_DEFINITIONS };
