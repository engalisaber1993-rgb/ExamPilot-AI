/**
 * Enterprise Admin Platform — module service factory.
 */

import type {
  AdminModuleDefinition,
  AdminModuleId,
  IAdminModuleFactory,
  IAdminModuleService,
  IAdminStore,
  IPermissionEngine,
  IAuditEngine,
} from "@/types/admin-platform";
import { createBaseAdminModuleService } from "../base/base-admin-module.service";

export type AdminModuleFactoryDeps = {
  store: IAdminStore;
  permissions: IPermissionEngine;
  audit: IAuditEngine;
};

export function createAdminModuleFactory(deps: AdminModuleFactoryDeps): IAdminModuleFactory {
  return {
    create(definition) {
      const moduleStore = deps.store.getModuleStore(definition.id);
      return createBaseAdminModuleService({
        store: moduleStore,
        permissions: deps.permissions,
        audit: deps.audit,
        definition,
      });
    },

    createAll(definitions) {
      const map = new Map<AdminModuleId, IAdminModuleService>();
      for (const definition of definitions) {
        map.set(definition.id, this.create(definition));
      }
      return map;
    },
  };
}
