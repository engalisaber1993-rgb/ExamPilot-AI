/**
 * Enterprise Admin Platform — permission engine.
 * Wraps RBAC and enforces module-level admin permissions.
 */

import { PERMISSIONS } from "@/types/auth";
import type {
  AdminActor,
  AdminAuditAction,
  AdminModuleId,
  AdminPermissionContext,
  AdminPermissionResult,
  IPermissionEngine,
} from "@/types/admin-platform";
import { ADMIN_MODULE_PERMISSIONS } from "@/types/admin-platform";
import { ADMIN_MODULE_DEFINITION_MAP } from "../modules/module-definitions";

const ACTION_PERMISSION_MAP: Record<AdminAuditAction, string> = {
  create: ADMIN_MODULE_PERMISSIONS.CREATE,
  read: ADMIN_MODULE_PERMISSIONS.VIEW,
  update: ADMIN_MODULE_PERMISSIONS.UPDATE,
  delete: ADMIN_MODULE_PERMISSIONS.DELETE,
  restore: ADMIN_MODULE_PERMISSIONS.UPDATE,
  export: ADMIN_MODULE_PERMISSIONS.EXPORT,
  import: ADMIN_MODULE_PERMISSIONS.IMPORT,
  bulkAction: ADMIN_MODULE_PERMISSIONS.BULK,
  permissionChange: ADMIN_MODULE_PERMISSIONS.UPDATE,
  settingsChange: ADMIN_MODULE_PERMISSIONS.UPDATE,
};

export type PermissionEngineDeps = {
  rbac?: {
    getUserPermissions(userId: string): Promise<string[]>;
    hasPermission(userId: string, permission: string): Promise<boolean>;
  };
};

export function createPermissionEngine(deps: PermissionEngineDeps = {}): IPermissionEngine {
  function hasPermission(actor: AdminActor, permission: string): boolean {
    if (actor.permissions.includes(PERMISSIONS.ADMIN_ACCESS)) return true;
    if (actor.permissions.includes(permission)) return true;
    if (actor.roles.includes("SUPER_ADMIN")) return true;
    if (actor.roles.includes("ADMIN") && permission.startsWith("admin:module:")) return true;
    return false;
  }

  return {
    getRequiredPermissions(moduleId, action) {
      const definition = ADMIN_MODULE_DEFINITION_MAP.get(moduleId as AdminModuleId);
      const actionPerm = ACTION_PERMISSION_MAP[action as AdminAuditAction];
      const perms: string[] = [PERMISSIONS.ADMIN_ACCESS];
      if (actionPerm) perms.push(actionPerm);
      if (definition) perms.push(...definition.requiredPermissions);
      return [...new Set(perms)];
    },

    async check(context) {
      const required = this.getRequiredPermissions(context.moduleId, context.action);
      const missing = required.filter((p) => !hasPermission(context.actor, p));

      if (missing.length === 0) {
        return { allowed: true, requiredPermissions: required };
      }

      if (deps.rbac) {
        for (const perm of missing) {
          const allowed = await deps.rbac.hasPermission(context.actor.userId, perm);
          if (allowed) {
            return { allowed: true, requiredPermissions: required };
          }
        }
      }

      return {
        allowed: false,
        reason: `Missing permissions: ${missing.join(", ")}`,
        requiredPermissions: required,
      };
    },

    async checkModuleAccess(actor, moduleId) {
      return this.check({
        actor,
        moduleId,
        action: "read" as AdminAuditAction,
      });
    },

    async canPerform(actor, moduleId, action) {
      const result = await this.check({
        actor,
        moduleId,
        action: action as AdminAuditAction,
      });
      return result.allowed;
    },
  };
}

export const permissionEngine = createPermissionEngine();
