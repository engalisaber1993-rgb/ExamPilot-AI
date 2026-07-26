/**
 * Enterprise Admin Platform — audit engine.
 * Centralized audit logging for all admin operations.
 */

import type {
  AdminAuditEntry,
  BaseAdminQuery,
  EntityId,
  IAuditEngine,
  IAdminStore,
  PaginatedResult,
  AdminModuleId,
} from "@/types/admin-platform";
import { generateId, nowIso, paginate } from "../utils/admin.utils";

export type AuditEngineDeps = {
  store: Pick<IAdminStore, "audit">;
};

export function createAuditEngine(deps: AuditEngineDeps): IAuditEngine {
  return {
    async log(entry) {
      const record: AdminAuditEntry = {
        ...entry,
        id: generateId("audit"),
        timestamp: nowIso(),
      };
      return deps.store.audit.append(record);
    },

    async list(query) {
      return deps.store.audit.list(query);
    },

    async getById(entryId) {
      return deps.store.audit.getById(entryId);
    },

    async getByResource(resourceType, resourceId, query = {}) {
      const all = await deps.store.audit.list({
        ...query,
        moduleId: resourceType as AdminModuleId,
      });
      const filtered = all.items.filter((e) => e.resourceId === resourceId);
      return paginate(filtered, query);
    },
  };
}
