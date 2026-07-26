/**
 * Enterprise Admin Platform — platform service adapters.
 * Bridges admin modules to existing platform services without modifying engines.
 */

import { certificationManagementService } from "@/services/certification-management";
import { dashboardService } from "@/services/dashboard/dashboard.service";
import { platformIntegrationService } from "@/services/platform-integration";
import { rbacService } from "@/services/auth/rbac.service";
import type { AdminPlatformAdapterDependencies } from "@/types/admin-platform";

export function createDefaultPlatformAdapters(): AdminPlatformAdapterDependencies {
  return {
    certificationManagement: certificationManagementService,
    dashboard: dashboardService,
    platformIntegration: platformIntegrationService,
    rbac: {
      getUserPermissions: (userId) => rbacService.getUserPermissions(userId),
      getUserRoles: (userId) => rbacService.getUserRoles(userId),
      hasPermission: async (userId, permission) => {
        const perms = await rbacService.getUserPermissions(userId);
        return perms.includes(permission);
      },
    },
  };
}

export type PlatformAdapterBridge = {
  adapters: AdminPlatformAdapterDependencies;
  getCertificationManagement: () => NonNullable<AdminPlatformAdapterDependencies["certificationManagement"]>;
  getDashboard: () => NonNullable<AdminPlatformAdapterDependencies["dashboard"]>;
  getPlatformIntegration: () => NonNullable<AdminPlatformAdapterDependencies["platformIntegration"]>;
  getRbac: () => NonNullable<AdminPlatformAdapterDependencies["rbac"]>;
};

export function createPlatformAdapterBridge(
  adapters: AdminPlatformAdapterDependencies = createDefaultPlatformAdapters()
): PlatformAdapterBridge {
  return {
    adapters,
    getCertificationManagement() {
      if (!adapters.certificationManagement) {
        throw new Error("Certification management adapter not configured");
      }
      return adapters.certificationManagement;
    },
    getDashboard() {
      if (!adapters.dashboard) {
        throw new Error("Dashboard adapter not configured");
      }
      return adapters.dashboard;
    },
    getPlatformIntegration() {
      if (!adapters.platformIntegration) {
        throw new Error("Platform integration adapter not configured");
      }
      return adapters.platformIntegration;
    },
    getRbac() {
      if (!adapters.rbac) {
        throw new Error("RBAC adapter not configured");
      }
      return adapters.rbac;
    },
  };
}
