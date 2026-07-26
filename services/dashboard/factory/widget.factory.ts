/**
 * Enterprise Live Dashboard — widget factory.
 * Creates runtime widget instances from registry definitions.
 */

import type { WidgetIdValue } from "@/types/dashboard/enums";
import type {
  IWidgetFactory,
  IWidgetRegistry,
  WidgetInstance,
} from "@/types/dashboard/widgets";
import { widgetRegistry } from "../registry/widget.registry";

export function createWidgetFactory(
  registry: IWidgetRegistry = widgetRegistry
): IWidgetFactory {
  return {
    create<TId extends WidgetIdValue>(id: TId): WidgetInstance<TId> | null {
      const definition = registry.get(id);
      if (!definition) return null;

      return {
        definition: definition as WidgetInstance<TId>["definition"],
        getData(snapshot) {
          return definition.extractData(snapshot) as ReturnType<
            WidgetInstance<TId>["getData"]
          >;
        },
        isEmpty(snapshot) {
          const data = definition.extractData(snapshot);
          return definition.isEmpty(data);
        },
      };
    },

    createAll() {
      return registry
        .getAll()
        .map((def) => this.create(def.id))
        .filter((w): w is WidgetInstance => w !== null);
    },

    createByCategory(category) {
      return registry
        .getByCategory(category)
        .map((def) => this.create(def.id))
        .filter((w): w is WidgetInstance => w !== null);
    },
  };
}

export const widgetFactory = createWidgetFactory();
