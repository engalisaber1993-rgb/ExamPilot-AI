/**
 * Enterprise Admin Platform — store interfaces.
 */

import type { AdminEntity, AdminAuditEntry, AdminSetting } from "./models";
import type { AdminEntityVersion } from "./models";
import type { EntityId } from "./common";
import type { AdminModuleId } from "./enums";
import type { BaseAdminQuery, PaginatedResult } from "./queries";

/** In-memory / persistent store for admin module entities. */
export interface IAdminModuleStore<T extends AdminEntity = AdminEntity> {
  create(entity: T): Promise<T>;
  update(entityId: EntityId, patch: Partial<T>): Promise<T | null>;
  getById(entityId: EntityId, includeDeleted?: boolean): Promise<T | null>;
  list(query: BaseAdminQuery): Promise<PaginatedResult<T>>;
  softDelete(entityId: EntityId, deletedBy: EntityId): Promise<T | null>;
  restore(entityId: EntityId): Promise<T | null>;
  getVersions(entityId: EntityId): Promise<AdminEntityVersion<T>[]>;
  saveVersion(entityId: EntityId, version: AdminEntityVersion<T>): Promise<void>;
}

/** Central admin platform store. */
export interface IAdminStore {
  getModuleStore<T extends AdminEntity>(moduleId: AdminModuleId): IAdminModuleStore<T>;
  audit: {
    append(entry: AdminAuditEntry): Promise<AdminAuditEntry>;
    list(query: BaseAdminQuery & { moduleId?: AdminModuleId }): Promise<PaginatedResult<AdminAuditEntry>>;
    getById(entryId: EntityId): Promise<AdminAuditEntry | null>;
  };
  settings: {
    get(key: string): Promise<AdminSetting | null>;
    set(setting: AdminSetting): Promise<AdminSetting>;
    list(query?: BaseAdminQuery): Promise<PaginatedResult<AdminSetting>>;
    delete(key: string): Promise<boolean>;
  };
}
