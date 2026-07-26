/**
 * Enterprise Admin Platform — base admin module service.
 * Implements all enterprise capabilities for every admin module.
 */

import type {
  AdminAuditAction,
  AdminEntity,
  AdminModuleDefinition,
  AdminOperationContext,
  AdminSearchResult,
  BaseAdminQuery,
  BulkActionRequest,
  BulkActionResult,
  EntityId,
  ExportRequest,
  ExportResult,
  IAdminModuleService,
  IAdminModuleStore,
  ImportRequest,
  ImportResult,
  PaginatedResult,
  AdminEntityVersion,
  VersionHistoryQuery,
} from "@/types/admin-platform";
import {
  AdminAuditAction as AuditAction,
  AdminBulkAction,
  AdminErrorCode,
} from "@/types/admin-platform";
import type { IAuditEngine, IPermissionEngine } from "@/types/admin-platform";
import {
  adminFailure,
  adminSuccess,
  applySearch,
  notFound,
  nowIso,
  parseImportData,
  permissionDenied,
  serializeExport,
} from "../utils/admin.utils";

export type BaseAdminModuleServiceDeps = {
  store: IAdminModuleStore;
  permissions: IPermissionEngine;
  audit: IAuditEngine;
  definition: AdminModuleDefinition;
};

export function createBaseAdminModuleService(
  deps: BaseAdminModuleServiceDeps
): IAdminModuleService {
  const { store, permissions, audit, definition } = deps;

  async function authorize(
    ctx: AdminOperationContext,
    action: AdminAuditAction
  ): Promise<boolean> {
    const result = await permissions.check({
      actor: ctx.actor,
      moduleId: definition.id,
      action,
    });
    return result.allowed;
  }

  async function logAudit(
    ctx: AdminOperationContext,
    action: AdminAuditAction,
    resourceId: EntityId | null,
    changes?: Record<string, unknown>
  ): Promise<void> {
    await audit.log({
      moduleId: definition.id,
      action,
      resourceType: definition.id,
      resourceId,
      actor: ctx.actor,
      changes,
      metadata: { correlationId: ctx.correlationId },
      ipAddress: ctx.ipAddress,
    });
  }

  async function saveVersionSnapshot(
    entity: AdminEntity,
    ctx: AdminOperationContext
  ): Promise<void> {
    const versions = await store.getVersions(entity.id);
    await store.saveVersion(entity.id, {
      version: versions.length + 1,
      entityId: entity.id,
      snapshot: { ...entity },
      changedBy: ctx.actor.userId,
      changedAt: nowIso(),
    });
  }

  return {
    moduleId: definition.id,
    definition,

    async getById(entityId, ctx) {
      if (!(await authorize(ctx, AuditAction.READ))) {
        return permissionDenied("Read access denied");
      }
      const entity = await store.getById(entityId);
      if (!entity) return notFound(definition.title, entityId);
      await logAudit(ctx, AuditAction.READ, entityId);
      return adminSuccess(entity);
    },

    async list(query, ctx) {
      if (!(await authorize(ctx, AuditAction.READ))) {
        return permissionDenied("List access denied");
      }
      const result = await store.list(query);
      return adminSuccess(result);
    },

    async search(term, query, ctx) {
      if (!(await authorize(ctx, AuditAction.READ))) {
        return permissionDenied("Search access denied");
      }
      const all = await store.list({ ...query, page: 1, pageSize: 10000 });
      const matched = applySearch(all.items, term);
      const results: AdminSearchResult<AdminEntity>[] = matched.map((item, i) => ({
        ...item,
        relevanceScore: 1 - i * 0.01,
      }));
      return adminSuccess(results);
    },

    async create(input, ctx) {
      if (!(await authorize(ctx, AuditAction.CREATE))) {
        return permissionDenied("Create access denied");
      }
      const entity = await store.create(input as AdminEntity);
      await saveVersionSnapshot(entity, ctx);
      await logAudit(ctx, AuditAction.CREATE, entity.id, { input });
      return adminSuccess(entity);
    },

    async update(entityId, patch, ctx) {
      if (!(await authorize(ctx, AuditAction.UPDATE))) {
        return permissionDenied("Update access denied");
      }
      const existing = await store.getById(entityId);
      if (!existing) return notFound(definition.title, entityId);
      await saveVersionSnapshot(existing, ctx);
      const updated = await store.update(entityId, patch);
      if (!updated) return notFound(definition.title, entityId);
      await logAudit(ctx, AuditAction.UPDATE, entityId, { patch });
      return adminSuccess(updated);
    },

    async softDelete(entityId, ctx) {
      if (!(await authorize(ctx, AuditAction.DELETE))) {
        return permissionDenied("Delete access denied");
      }
      const deleted = await store.softDelete(entityId, ctx.actor.userId);
      if (!deleted) return notFound(definition.title, entityId);
      await logAudit(ctx, AuditAction.DELETE, entityId);
      return adminSuccess(deleted);
    },

    async restore(entityId, ctx) {
      if (!(await authorize(ctx, AuditAction.RESTORE))) {
        return permissionDenied("Restore access denied");
      }
      const restored = await store.restore(entityId);
      if (!restored) return notFound(definition.title, entityId);
      await logAudit(ctx, AuditAction.RESTORE, entityId);
      return adminSuccess(restored);
    },

    async bulkAction(request, ctx) {
      if (!(await authorize(ctx, AuditAction.BULK_ACTION))) {
        return permissionDenied("Bulk action access denied");
      }
      const result: BulkActionResult = {
        succeeded: [],
        failed: [],
        total: request.entityIds.length,
      };

      for (const entityId of request.entityIds) {
        try {
          switch (request.action) {
            case AdminBulkAction.DELETE: {
              const del = await store.softDelete(entityId, ctx.actor.userId);
              if (del) result.succeeded.push(entityId);
              else result.failed.push({ entityId, error: "Not found" });
              break;
            }
            case AdminBulkAction.RESTORE: {
              const res = await store.restore(entityId);
              if (res) result.succeeded.push(entityId);
              else result.failed.push({ entityId, error: "Not found" });
              break;
            }
            default:
              result.failed.push({ entityId, error: `Unsupported action: ${request.action}` });
          }
        } catch (err) {
          result.failed.push({
            entityId,
            error: err instanceof Error ? err.message : "Unknown error",
          });
        }
      }

      await logAudit(ctx, AuditAction.BULK_ACTION, null, {
        action: request.action,
        result,
      });
      return adminSuccess(result);
    },

    async exportData(request, ctx) {
      if (!(await authorize(ctx, AuditAction.EXPORT))) {
        return permissionDenied("Export access denied");
      }
      let items: AdminEntity[];
      if (request.entityIds?.length) {
        const fetched = await Promise.all(
          request.entityIds.map((id) => store.getById(id, true))
        );
        items = fetched.filter((e): e is AdminEntity => e !== null);
      } else {
        const listed = await store.list(request.query ?? {});
        items = listed.items;
      }
      const exportResult: ExportResult = {
        format: request.format,
        recordCount: items.length,
        data: serializeExport(items),
        exportedAt: nowIso(),
      };
      await logAudit(ctx, AuditAction.EXPORT, null, {
        recordCount: items.length,
      });
      return adminSuccess(exportResult);
    },

    async importData(request, ctx) {
      if (!(await authorize(ctx, AuditAction.IMPORT))) {
        return permissionDenied("Import access denied");
      }
      try {
        const records = parseImportData<AdminEntity>(request.data);
        const importResult: ImportResult = {
          created: 0,
          updated: 0,
          failed: 0,
          errors: [],
        };

        for (let i = 0; i < records.length; i++) {
          try {
            const existing = records[i].id
              ? await store.getById(records[i].id, true)
              : null;
            if (existing) {
              await store.update(records[i].id, records[i]);
              importResult.updated++;
            } else {
              const { id: _id, ...rest } = records[i];
              await store.create(rest as AdminEntity);
              importResult.created++;
            }
          } catch (err) {
            importResult.failed++;
            importResult.errors.push({
              row: i + 1,
              message: err instanceof Error ? err.message : "Import failed",
            });
          }
        }

        await logAudit(ctx, AuditAction.IMPORT, null, importResult);
        return adminSuccess(importResult);
      } catch (err) {
        return adminFailure(
          AdminErrorCode.IMPORT_FAILED,
          err instanceof Error ? err.message : "Import failed"
        );
      }
    },

    async getVersionHistory(query, ctx) {
      if (!(await authorize(ctx, AuditAction.READ))) {
        return permissionDenied("Version history access denied");
      }
      const versions = await store.getVersions(query.entityId);
      const page = query.page ?? 1;
      const pageSize = query.pageSize ?? 25;
      const start = (page - 1) * pageSize;
      const slice = versions.slice(start, start + pageSize);
      const result: PaginatedResult<AdminEntityVersion> = {
        items: slice,
        total: versions.length,
        page,
        pageSize,
        hasMore: start + pageSize < versions.length,
      };
      return adminSuccess(result);
    },

    async getAuditTrail(entityId, query, ctx) {
      if (!(await authorize(ctx, AuditAction.READ))) {
        return permissionDenied("Audit trail access denied");
      }
      const trail = await audit.getByResource(definition.id, entityId, query);
      return adminSuccess(trail);
    },
  };
}
