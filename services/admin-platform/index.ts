/**
 * Enterprise Admin Platform — service barrel.
 */

export {
  adminPlatformService,
  createAdminPlatformService,
  type AdminPlatformDependencies,
} from "./admin-platform.service";

export { createBaseAdminModuleService } from "./base/base-admin-module.service";
export type { BaseAdminModuleServiceDeps } from "./base/base-admin-module.service";

export { createAdminModuleFactory } from "./factory/admin-module.factory";
export type { AdminModuleFactoryDeps } from "./factory/admin-module.factory";

export { createModuleRegistry, moduleRegistry } from "./registry/module.registry";
export { createNavigationRegistry, navigationRegistry } from "./registry/navigation.registry";

export { createPermissionEngine, permissionEngine } from "./engines/permission.engine";
export type { PermissionEngineDeps } from "./engines/permission.engine";

export { createAuditEngine } from "./engines/audit.engine";
export type { AuditEngineDeps } from "./engines/audit.engine";

export { createSettingsEngine } from "./engines/settings.engine";
export type { SettingsEngineDeps } from "./engines/settings.engine";

export {
  createDefaultPlatformAdapters,
  createPlatformAdapterBridge,
} from "./adapters/platform.adapter";
export type { PlatformAdapterBridge } from "./adapters/platform.adapter";

export {
  ADMIN_MODULE_DEFINITIONS,
  ADMIN_MODULE_DEFINITION_MAP,
  ADMIN_MODULE_CATEGORY_LABELS,
} from "./modules/module-definitions";

export {
  createInMemoryAdminStore,
  createInMemoryModuleStore,
  inMemoryAdminStore,
} from "./store/in-memory-admin.store";

export {
  nowIso,
  generateId,
  notFound,
  permissionDenied,
  validationFailed,
  adminSuccess,
  adminFailure,
  paginate,
  applySearch,
  applyFilters,
  createBaseEntity,
  serializeExport,
  parseImportData,
} from "./utils/admin.utils";

export type { AdminPlatformDependencies as AdminServiceDependencies } from "./admin-platform.service";
