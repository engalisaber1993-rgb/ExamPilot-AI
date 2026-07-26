/**
 * Enterprise Admin Platform — shared utilities.
 */

import type { EntityId, IsoTimestamp } from "@/types/admin-platform";
import {
  AdminErrorCode,
  adminFailure,
  adminSuccess,
  type AdminServiceResult,
} from "@/types/admin-platform";
import type { AdminEntity } from "@/types/admin-platform";
import type { BaseAdminQuery, PaginatedResult } from "@/types/admin-platform";

export function nowIso(): IsoTimestamp {
  return new Date().toISOString();
}

export function generateId(prefix = "adm"): EntityId {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function notFound<T>(resource: string, id: EntityId): AdminServiceResult<T> {
  return adminFailure(AdminErrorCode.NOT_FOUND, `${resource} not found: ${id}`);
}

export function permissionDenied<T>(reason: string): AdminServiceResult<T> {
  return adminFailure(AdminErrorCode.PERMISSION_DENIED, reason);
}

export function validationFailed<T>(message: string): AdminServiceResult<T> {
  return adminFailure(AdminErrorCode.VALIDATION_FAILED, message);
}

export { adminSuccess, adminFailure };

export function paginate<T>(
  items: T[],
  query: BaseAdminQuery,
  defaultPageSize = 25
): PaginatedResult<T> {
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.max(1, query.pageSize ?? defaultPageSize);
  const start = (page - 1) * pageSize;
  const slice = items.slice(start, start + pageSize);
  return {
    items: slice,
    total: items.length,
    page,
    pageSize,
    hasMore: start + pageSize < items.length,
  };
}

export function applySearch<T extends AdminEntity>(
  items: T[],
  term: string
): T[] {
  const lower = term.toLowerCase();
  return items.filter(
    (item) =>
      item.label.toLowerCase().includes(lower) ||
      item.id.toLowerCase().includes(lower) ||
      item.status.toLowerCase().includes(lower)
  );
}

export function applyFilters<T extends AdminEntity>(
  items: T[],
  query: BaseAdminQuery
): T[] {
  let result = items;

  if (!query.includeDeleted) {
    result = result.filter((item) => !item.isDeleted);
  }

  if (query.search) {
    result = applySearch(result, query.search);
  }

  if (query.filters) {
    for (const [key, value] of Object.entries(query.filters)) {
      if (value === undefined || value === null) continue;
      result = result.filter((item) => {
        const field = (item as Record<string, unknown>)[key];
        if (Array.isArray(value)) return value.includes(field);
        return field === value;
      });
    }
  }

  if (query.sortBy) {
    const dir = query.sortDirection === "desc" ? -1 : 1;
    result = [...result].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[query.sortBy!];
      const bVal = (b as Record<string, unknown>)[query.sortBy!];
      if (aVal === bVal) return 0;
      if (aVal == null) return dir;
      if (bVal == null) return -dir;
      return aVal < bVal ? -dir : dir;
    });
  }

  return result;
}

export function createBaseEntity(
  label: string,
  status = "active",
  metadata?: Record<string, unknown>
): Omit<AdminEntity, "id"> {
  const now = nowIso();
  return {
    label,
    status,
    metadata,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    deletedBy: null,
    isDeleted: false,
  };
}

export function serializeExport<T>(items: T[]): string {
  return JSON.stringify(items, null, 2);
}

export function parseImportData<T>(data: string): T[] {
  const parsed = JSON.parse(data) as unknown;
  if (!Array.isArray(parsed)) {
    throw new Error("Import data must be a JSON array");
  }
  return parsed as T[];
}
