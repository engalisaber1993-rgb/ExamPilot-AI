/**
 * Enterprise Admin Platform — top-level orchestrator service.
 * Single entry point for the enterprise admin control center.
 */

import type {
  AdminDashboardMetrics,
  AdminEntity,
  AdminOperationContext,
  AdminPlatformConfig,
  AdminPlatformDependencies,
  IAdminPlatformService,
} from "@/types/admin-platform";
import {
  AdminModuleId,
  AdminErrorCode,
  adminFailure,
  adminSuccess,
  DEFAULT_ADMIN_PLATFORM_CONFIG,
} from "@/types/admin-platform";
import { createDefaultPlatformAdapters } from "./adapters/platform.adapter";
import { createAuditEngine } from "./engines/audit.engine";
import { createPermissionEngine } from "./engines/permission.engine";
import { createSettingsEngine } from "./engines/settings.engine";
import { createAdminModuleFactory } from "./factory/admin-module.factory";
import {
  ADMIN_MODULE_DEFINITIONS,
} from "./modules/module-definitions";
import { createModuleRegistry } from "./registry/module.registry";
import { createNavigationRegistry } from "./registry/navigation.registry";
import { prismaAdminStore } from "@/lib/repositories/default-stores";
import { nowIso } from "./utils/admin.utils";

export type { AdminPlatformDependencies };

export function createAdminPlatformService(
  deps: AdminPlatformDependencies = {}
): IAdminPlatformService {
  const config: AdminPlatformConfig = {
    ...DEFAULT_ADMIN_PLATFORM_CONFIG,
    ...deps.config,
  };

  const store = deps.store ?? prismaAdminStore;
  const adapters = deps.adapters ?? createDefaultPlatformAdapters();

  const permissions = createPermissionEngine({ rbac: adapters.rbac });
  const audit = createAuditEngine({ store });
  const settings = createSettingsEngine({ store, audit });
  const factory = createAdminModuleFactory({ store, permissions, audit });
  const modules = createModuleRegistry();
  const navigation = createNavigationRegistry();

  function registerAllModules(): void {
    for (const definition of ADMIN_MODULE_DEFINITIONS) {
      const service = factory.create(definition);
      modules.register(definition, service);

      navigation.register({
        id: definition.id,
        moduleId: definition.id,
        label: definition.title,
        route: definition.route,
        category: definition.category,
        icon: definition.icon,
        sortOrder: definition.sortOrder,
      });
    }
  }

  registerAllModules();

  return {
    modules,
    navigation,
    permissions,
    audit,
    settings,
    factory,

    getModule<T extends AdminEntity>(moduleId: AdminModuleId) {
      const definition = modules.getDefinition(moduleId);
      if (!definition) {
        return adminFailure(AdminErrorCode.MODULE_NOT_REGISTERED, `Module not registered: ${moduleId}`);
      }
      if (!definition.enabled) {
        return adminFailure(AdminErrorCode.MODULE_DISABLED, `Module disabled: ${moduleId}`);
      }
      const service = modules.getService<T>(moduleId);
      if (!service) {
        return adminFailure(AdminErrorCode.MODULE_NOT_REGISTERED, `Module service not found: ${moduleId}`);
      }
      return adminSuccess(service);
    },

    async getDashboardMetrics(ctx: AdminOperationContext) {
      const access = await permissions.checkModuleAccess(ctx.actor, AdminModuleId.DASHBOARD);
      if (!access.allowed) {
        return adminFailure(AdminErrorCode.PERMISSION_DENIED, access.reason ?? "Access denied");
      }

      const auditRecent = await audit.list({ page: 1, pageSize: 1 });
      const usersModule = modules.get(AdminModuleId.USERS);
      const orgsModule = modules.get(AdminModuleId.ORGANIZATIONS);
      const jobsModule = modules.get(AdminModuleId.AI_PROCESSING_JOBS);

      const [users, orgs, jobs] = await Promise.all([
        usersModule?.list({}, ctx),
        orgsModule?.list({}, ctx),
        jobsModule?.list({}, ctx),
      ]);

      const metrics: AdminDashboardMetrics = {
        totalUsers: users?.success ? users.data.total : 0,
        activeOrganizations: orgs?.success ? orgs.data.total : 0,
        pendingJobs: jobs?.success ? jobs.data.total : 0,
        systemHealth: "healthy",
        recentAuditCount: auditRecent.total,
        moduleCount: modules.list().length,
        lastUpdated: nowIso(),
      };

      return adminSuccess(metrics);
    },

    async initialize() {
      registerAllModules();
      return adminSuccess({ moduleCount: modules.list().length });
    },

    getConfig() {
      return config;
    },
  };
}

export const adminPlatformService = createAdminPlatformService();
