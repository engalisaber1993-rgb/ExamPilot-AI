/**
 * Enterprise Admin Platform — Prisma-backed module store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import type {
  AdminAuditEntry,
  AdminEntity,
  AdminEntityVersion,
  AdminModuleId,
  AdminSetting,
  BaseAdminQuery,
  EntityId,
  IAdminModuleStore,
  IAdminStore,
  PaginatedResult,
} from "@/types/admin-platform";
import { applyFilters, generateId, nowIso, paginate } from "@/services/admin-platform/utils/admin.utils";

import { createPrismaEntityCollection, findEntityByLookupKey } from "../base/entity-collection";

type AdminSettingEntity = AdminSetting & { id: string };
type AdminEntityVersionEntity<T extends AdminEntity> = AdminEntityVersion<T> & { id: string };

function versionEntityId(entityId: EntityId, version: number): string {
  return `${entityId}:${version}`;
}

function createPrismaModuleStore<T extends AdminEntity>(moduleId: AdminModuleId): IAdminModuleStore<T> {
  const entities = createPrismaEntityCollection<T>(
    PlatformModule.ADMIN,
    `entity_${moduleId}`,
    (entity) => ({
      status: entity.status,
      lookupKey: entity.id,
    })
  );

  const versionRecords = createPrismaEntityCollection<AdminEntityVersionEntity<T>>(
    PlatformModule.ADMIN,
    `version_${moduleId}`,
    (version) => ({
      parentId: version.entityId,
      lookupKey: versionEntityId(version.entityId, version.version),
    })
  );

  return {
    async create(entity) {
      const id = generateId(moduleId.slice(0, 3));
      const timestamp = nowIso();
      const record = {
        ...entity,
        id,
        createdAt: timestamp,
        updatedAt: timestamp,
        deletedAt: null,
        deletedBy: null,
        isDeleted: false,
      } as T;
      await entities.save(record);
      return record;
    },

    async update(entityId, patch) {
      const existing = await entities.findById(entityId);
      if (!existing) return null;
      const updated = {
        ...existing,
        ...patch,
        id: entityId,
        updatedAt: nowIso(),
      } as T;
      await entities.save(updated);
      return updated;
    },

    async getById(entityId, includeDeleted = false) {
      const entity = await entities.findById(entityId);
      if (!entity) return null;
      if (!includeDeleted && entity.isDeleted) return null;
      return entity;
    },

    async list(query) {
      const all = await entities.listAll();
      const filtered = applyFilters(all, query);
      return paginate(filtered, query);
    },

    async softDelete(entityId, deletedBy) {
      const existing = await entities.findById(entityId);
      if (!existing) return null;
      const updated = {
        ...existing,
        isDeleted: true,
        deletedAt: nowIso(),
        deletedBy,
        updatedAt: nowIso(),
      } as T;
      await entities.save(updated);
      return updated;
    },

    async restore(entityId) {
      const existing = await entities.findById(entityId);
      if (!existing) return null;
      const updated = {
        ...existing,
        isDeleted: false,
        deletedAt: null,
        deletedBy: null,
        updatedAt: nowIso(),
      } as T;
      await entities.save(updated);
      return updated;
    },

    async getVersions(entityId) {
      const records = await versionRecords.filter((version) => version.entityId === entityId);
      return records.map(({ id: _id, ...version }) => version);
    },

    async saveVersion(entityId, version) {
      const entity: AdminEntityVersionEntity<T> = {
        ...version,
        entityId,
        id: versionEntityId(entityId, version.version),
      };
      await versionRecords.save(entity);
    },
  };
}

const auditEntries = createPrismaEntityCollection<AdminAuditEntry>(
  PlatformModule.ADMIN,
  "audit_entry",
  (entry) => ({
    ownerId: entry.actor.userId,
    status: entry.action,
  })
);

const settings = createPrismaEntityCollection<AdminSettingEntity>(
  PlatformModule.ADMIN,
  "setting",
  (setting) => ({
    lookupKey: setting.key,
  })
);

export function createPrismaAdminStore(): IAdminStore {
  const moduleStores = new Map<string, IAdminModuleStore<AdminEntity>>();

  return {
    getModuleStore<T extends AdminEntity>(moduleId: AdminModuleId): IAdminModuleStore<T> {
      if (!moduleStores.has(moduleId)) {
        moduleStores.set(moduleId, createPrismaModuleStore<AdminEntity>(moduleId));
      }
      return moduleStores.get(moduleId)! as IAdminModuleStore<T>;
    },

    audit: {
      async append(entry) {
        await auditEntries.save(entry);
        return entry;
      },

      async list(query) {
        let items = await auditEntries.listAll();
        if (query.moduleId) {
          items = items.filter((entry) => entry.moduleId === query.moduleId);
        }
        if (query.search) {
          const term = query.search.toLowerCase();
          items = items.filter(
            (entry) =>
              entry.action.toLowerCase().includes(term) ||
              entry.resourceType.toLowerCase().includes(term)
          );
        }
        return paginate(items, query);
      },

      async getById(entryId) {
        return auditEntries.findById(entryId);
      },
    },

    settings: {
      async get(key) {
        const entity = await findEntityByLookupKey<AdminSettingEntity>(
          PlatformModule.ADMIN,
          "setting",
          key
        );
        if (!entity) return null;
        const { id: _id, ...setting } = entity;
        return setting;
      },

      async set(setting) {
        const entity: AdminSettingEntity = { ...setting, id: setting.key };
        await settings.save(entity);
        return setting;
      },

      async list(query: BaseAdminQuery = {}) {
        const items = (await settings.listAll()).map(({ id: _id, ...setting }) => setting);
        return paginate(items, query);
      },

      async delete(key) {
        const entity = await findEntityByLookupKey<AdminSettingEntity>(
          PlatformModule.ADMIN,
          "setting",
          key
        );
        return entity ? settings.delete(entity.id) : false;
      },
    },
  };
}

export const prismaAdminStore = createPrismaAdminStore();
