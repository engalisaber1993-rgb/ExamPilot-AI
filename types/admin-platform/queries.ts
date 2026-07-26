/**
 * Enterprise Admin Platform — query, filter, and operation types.
 */

import type { AdminActor, EntityId } from "./common";
import type {
  AdminBulkAction,
  AdminExportFormat,
  AdminImportMode,
  AdminModuleId,
} from "./enums";

/** Sort direction for list queries. */
export type SortDirection = "asc" | "desc";

/** Pagination parameters. */
export type PaginationParams = {
  page?: number;
  pageSize?: number;
};

/** Base list query with search, filter, sort, and pagination. */
export type BaseAdminQuery = PaginationParams & {
  search?: string;
  sortBy?: string;
  sortDirection?: SortDirection;
  filters?: Record<string, unknown>;
  includeDeleted?: boolean;
};

/** Paginated list result wrapper. */
export type PaginatedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
};

/** Search result with relevance score. */
export type AdminSearchResult<T> = T & {
  relevanceScore: number;
};

/** Bulk action request. */
export type BulkActionRequest = {
  action: AdminBulkAction;
  entityIds: EntityId[];
  params?: Record<string, unknown>;
  actor: AdminActor;
};

/** Bulk action result. */
export type BulkActionResult = {
  succeeded: EntityId[];
  failed: Array<{ entityId: EntityId; error: string }>;
  total: number;
};

/** Export request. */
export type ExportRequest = {
  moduleId: AdminModuleId;
  format: AdminExportFormat;
  query?: BaseAdminQuery;
  entityIds?: EntityId[];
  actor: AdminActor;
};

/** Export result. */
export type ExportResult = {
  format: AdminExportFormat;
  recordCount: number;
  data: string;
  exportedAt: string;
};

/** Import request. */
export type ImportRequest = {
  moduleId: AdminModuleId;
  mode: AdminImportMode;
  data: string;
  format: AdminExportFormat;
  actor: AdminActor;
};

/** Import result. */
export type ImportResult = {
  created: number;
  updated: number;
  failed: number;
  errors: Array<{ row: number; message: string }>;
};

/** Version history query. */
export type VersionHistoryQuery = PaginationParams & {
  entityId: EntityId;
};
