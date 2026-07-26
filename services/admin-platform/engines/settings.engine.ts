/**
 * Enterprise Admin Platform — settings engine.
 * Manages platform and module-scoped configuration.
 */

import type {
  AdminActor,
  AdminSetting,
  BaseAdminQuery,
  ISettingsEngine,
  IAdminStore,
} from "@/types/admin-platform";
import { AdminAuditAction, AdminModuleId } from "@/types/admin-platform";
import { nowIso } from "../utils/admin.utils";
import type { IAuditEngine } from "@/types/admin-platform";

export type SettingsEngineDeps = {
  store: Pick<IAdminStore, "settings">;
  audit: IAuditEngine;
};

export function createSettingsEngine(deps: SettingsEngineDeps): ISettingsEngine {
  return {
    async get(key) {
      return deps.store.settings.get(key);
    },

    async set(key, value, actor, description) {
      const setting: AdminSetting = {
        key,
        value,
        description,
        isSecret: key.toLowerCase().includes("secret") || key.toLowerCase().includes("password"),
        updatedAt: nowIso(),
        updatedBy: actor.userId,
      };
      const saved = await deps.store.settings.set(setting);
      await deps.audit.log({
        moduleId: AdminModuleId.PLATFORM_SETTINGS,
        action: AdminAuditAction.SETTINGS_CHANGE,
        resourceType: "setting",
        resourceId: key,
        actor,
        changes: { key, value: setting.isSecret ? "[REDACTED]" : value },
      });
      return saved;
    },

    async list(query) {
      return deps.store.settings.list(query);
    },

    async delete(key, actor) {
      const deleted = await deps.store.settings.delete(key);
      if (deleted) {
        await deps.audit.log({
          moduleId: AdminModuleId.PLATFORM_SETTINGS,
          action: AdminAuditAction.DELETE,
          resourceType: "setting",
          resourceId: key,
          actor,
        });
      }
      return deleted;
    },

    async getByModule(moduleId) {
      const all = await deps.store.settings.list({ pageSize: 1000 });
      return all.items.filter((s) => s.moduleId === moduleId);
    },
  };
}
