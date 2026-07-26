/**
 * Enterprise Admin Platform — module registry.
 */

import type {
  AdminEntity,
  AdminModuleDefinition,
  AdminModuleId,
  AdminModuleCategory,
  IAdminModuleService,
  IModuleRegistry,
} from "@/types/admin-platform";

export function createModuleRegistry(): IModuleRegistry {
  const definitions = new Map<AdminModuleId, AdminModuleDefinition>();
  const services = new Map<AdminModuleId, IAdminModuleService>();

  return {
    register(definition, service) {
      definitions.set(definition.id, definition);
      services.set(definition.id, service);
    },

    get(moduleId) {
      return services.get(moduleId);
    },

    getDefinition(moduleId) {
      return definitions.get(moduleId);
    },

    list() {
      return [...definitions.values()].sort((a, b) => a.sortOrder - b.sortOrder);
    },

    listByCategory(category) {
      return this.list().filter((d) => d.category === category);
    },

    has(moduleId) {
      return services.has(moduleId);
    },

    getService<T extends AdminEntity>(moduleId: AdminModuleId) {
      return services.get(moduleId) as IAdminModuleService<T> | undefined;
    },
  };
}

export const moduleRegistry = createModuleRegistry();
