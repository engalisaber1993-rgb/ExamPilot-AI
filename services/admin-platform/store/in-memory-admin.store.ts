/**
 * Enterprise Admin Platform — in-memory module store.
 */

import type {
  AdminEntity,
  AdminEntityVersion,
  AdminAuditEntry,
  AdminSetting,
  BaseAdminQuery,
  EntityId,
  IAdminModuleStore,
  IAdminStore,
  PaginatedResult,
} from "@/types/admin-platform";
import { applyFilters, generateId, nowIso, paginate } from "../utils/admin.utils";

export function createInMemoryModuleStore<T extends AdminEntity>(
  moduleLabel: string
): IAdminModuleStore<T> {
  const entities = new Map<EntityId, T>();
  const versions = new Map<EntityId, AdminEntityVersion<T>[]>();

  return {
    async create(entity) {
      const id = generateId(moduleLabel.slice(0, 3));
      const now = nowIso();
      const record = {
        ...entity,
        id,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
        deletedBy: null,
        isDeleted: false,
      } as T;
      entities.set(id, record);
      return record;
    },

    async update(entityId, patch) {
      const existing = entities.get(entityId);
      if (!existing) return null;
      const updated = {
        ...existing,
        ...patch,
        id: entityId,
        updatedAt: nowIso(),
      } as T;
      entities.set(entityId, updated);
      return updated;
    },

    async getById(entityId, includeDeleted = false) {
      const entity = entities.get(entityId);
      if (!entity) return null;
      if (!includeDeleted && entity.isDeleted) return null;
      return entity;
    },

    async list(query) {
      const all = [...entities.values()];
      const filtered = applyFilters(all, query);
      return paginate(filtered, query);
    },

    async softDelete(entityId, deletedBy) {
      const existing = entities.get(entityId);
      if (!existing) return null;
      const updated = {
        ...existing,
        isDeleted: true,
        deletedAt: nowIso(),
        deletedBy,
        updatedAt: nowIso(),
      } as T;
      entities.set(entityId, updated);
      return updated;
    },

    async restore(entityId) {
      const existing = entities.get(entityId);
      if (!existing) return null;
      const updated = {
        ...existing,
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        updatedAt: nowIso(),
      } as T;
      entities.set(entityId, updated);
      return updated;
    },

    async getVersions(entityId) {
      return versions.get(entityId) ?? [];
    },

    async saveVersion(entityId, version) {
      const list = versions.get(entityId) ?? [];
      list.push(version);
      versions.set(entityId, list);
    },
  };
}

export function createInMemoryAdminStore(): IAdminStore {
  const moduleStores = new Map<string, IAdminModuleStore<AdminEntity>>();
  const auditEntries: AdminAuditEntry[] = [];
  const settingsMap = new Map<string, AdminSetting>();

  return {
    getModuleStore<T extends AdminEntity>(moduleId: string): IAdminModuleStore<T> {
      if (!moduleStores.has(moduleId)) {
        moduleStores.set(
          moduleId,
          createInMemoryModuleStore<AdminEntity>(moduleId)
        );
      }
      return moduleStores.get(moduleId)! as IAdminModuleStore<T>;
    },

    audit: {
      async append(entry: AdminAuditEntry): Promise<AdminAuditEntry> {
        auditEntries.push(entry);
        return entry;
      },
      async list(query: BaseAdminQuery & { moduleId?: import("@/types/admin-platform").AdminModuleId }): Promise<PaginatedResult<AdminAuditEntry>> {
        let items = [...auditEntries];
        if (query.moduleId) {
          items = items.filter((e) => e.moduleId === query.moduleId);
        }
        if (query.search) {
          const term = query.search.toLowerCase();
          items = items.filter(
            (e) =>
              e.action.toLowerCase().includes(term) ||
              e.resourceType.toLowerCase().includes(term)
          );
        }
        return paginate(items, query);
      },
      async getById(entryId: EntityId): Promise<AdminAuditEntry | null> {
        return auditEntries.find((e) => e.id === entryId) ?? null;
      },
    },

    settings: {
      async get(key: string): Promise<AdminSetting | null> {
        return settingsMap.get(key) ?? null;
      },
      async set(setting: AdminSetting): Promise<AdminSetting> {
        settingsMap.set(setting.key, setting);
        return setting;
      },
      async list(query: BaseAdminQuery = {}): Promise<PaginatedResult<AdminSetting>> {
        const items = [...settingsMap.values()];
        return paginate(items, query);
      },
      async delete(key: string): Promise<boolean> {
        return settingsMap.delete(key);
      },
    },
  };
}

export const inMemoryAdminStore = createInMemoryAdminStore();
