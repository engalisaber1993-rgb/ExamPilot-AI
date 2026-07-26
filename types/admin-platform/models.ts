/**
 * Enterprise Admin Platform — domain models.
 */

import type {
  AdminActor,
  AdminTimestamps,
  EntityId,
  IsoTimestamp,
  SoftDeleteMeta,
  VersionRecord,
} from "./common";
import type {
  AdminAuditAction,
  AdminCapability,
  AdminModuleCategory,
  AdminModuleId,
} from "./enums";
import type { AdminModulePermissionSlug } from "./enums";

/** Base admin entity with soft-delete and versioning support. */
export type AdminEntity = AdminTimestamps &
  SoftDeleteMeta & {
    id: EntityId;
    label: string;
    status: string;
    metadata?: Record<string, unknown>;
  };

/** Admin module definition registered in the module registry. */
export type AdminModuleDefinition = {
  id: AdminModuleId;
  title: string;
  description: string;
  category: AdminModuleCategory;
  icon: string;
  route: string;
  capabilities: AdminCapability[];
  requiredPermissions: AdminModulePermissionSlug[];
  platformEngineRef?: string;
  sortOrder: number;
  enabled: boolean;
};

/** Navigation item in the admin navigation registry. */
export type AdminNavigationItem = {
  id: string;
  moduleId: AdminModuleId;
  label: string;
  route: string;
  category: AdminModuleCategory;
  icon: string;
  sortOrder: number;
  children?: AdminNavigationItem[];
  badge?: string | number;
};

/** Navigation group for sidebar organization. */
export type AdminNavigationGroup = {
  category: AdminModuleCategory;
  label: string;
  items: AdminNavigationItem[];
  sortOrder: number;
};

/** Audit log entry for admin operations. */
export type AdminAuditEntry = {
  id: EntityId;
  moduleId: AdminModuleId;
  action: AdminAuditAction;
  resourceType: string;
  resourceId: EntityId | null;
  actor: AdminActor;
  changes?: Record<string, unknown>;
  metadata?: Record<string, unknown>;
  timestamp: IsoTimestamp;
  ipAddress?: string;
};

/** Platform setting entry. */
export type AdminSetting = {
  key: string;
  value: unknown;
  moduleId?: AdminModuleId;
  description?: string;
  isSecret: boolean;
  updatedAt: IsoTimestamp;
  updatedBy: EntityId | null;
};

/** Permission check context for admin operations. */
export type AdminPermissionContext = {
  actor: AdminActor;
  moduleId: AdminModuleId;
  action: AdminAuditAction;
  resourceId?: EntityId;
};

/** Permission check result. */
export type AdminPermissionResult = {
  allowed: boolean;
  reason?: string;
  requiredPermissions: string[];
};

/** Dashboard summary metrics for admin overview. */
export type AdminDashboardMetrics = {
  totalUsers: number;
  activeOrganizations: number;
  pendingJobs: number;
  systemHealth: "healthy" | "degraded" | "critical";
  recentAuditCount: number;
  moduleCount: number;
  lastUpdated: IsoTimestamp;
};

/** Module operation context passed through the admin service layer. */
export type AdminOperationContext = {
  actor: AdminActor;
  moduleId: AdminModuleId;
  correlationId?: string;
  ipAddress?: string;
};

/** Entity version snapshot wrapper. */
export type AdminEntityVersion<T extends AdminEntity = AdminEntity> = VersionRecord<T>;
