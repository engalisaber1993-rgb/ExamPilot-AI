/**
 * Enterprise Admin Platform — cross-module integration dependencies.
 */

import type { ICertificationManagementService } from "@/types/certification-management";
import type { IDashboardService } from "@/types/dashboard";
import type { IPlatformIntegrationService } from "@/types/platform-integration";

/** Adapter bundle for existing platform services. */
export type AdminPlatformAdapterDependencies = {
  certificationManagement?: ICertificationManagementService;
  dashboard?: IDashboardService;
  platformIntegration?: IPlatformIntegrationService;
  rbac?: {
    getUserPermissions(userId: string): Promise<string[]>;
    getUserRoles(userId: string): Promise<string[]>;
    hasPermission(userId: string, permission: string): Promise<boolean>;
  };
};

/** Full dependency injection bundle for admin platform. */
export type AdminPlatformDependencies = {
  store?: import("./store").IAdminStore;
  adapters?: AdminPlatformAdapterDependencies;
  config?: Partial<AdminPlatformConfig>;
};

/** Runtime configuration for admin platform. */
export type AdminPlatformConfig = {
  defaultPageSize: number;
  maxBulkActionSize: number;
  auditRetentionDays: number;
  enableVersionHistory: boolean;
  enableSoftDelete: boolean;
};

export const DEFAULT_ADMIN_PLATFORM_CONFIG: AdminPlatformConfig = {
  defaultPageSize: 25,
  maxBulkActionSize: 100,
  auditRetentionDays: 365,
  enableVersionHistory: true,
  enableSoftDelete: true,
};
