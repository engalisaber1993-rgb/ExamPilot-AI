/**
 * Enterprise Admin Platform — service interface contracts.
 * Implementations are injectable; no UI, API, or database migration logic.
 */

import type { AdminActor, EntityId } from "./common";
import type { AdminModuleId, AdminModuleCategory } from "./enums";
import type {
  AdminDashboardMetrics,
  AdminEntity,
  AdminModuleDefinition,
  AdminOperationContext,
  AdminPermissionContext,
  AdminPermissionResult,
  AdminAuditEntry,
  AdminSetting,
  AdminEntityVersion,
} from "./models";
import type {
  BaseAdminQuery,
  PaginatedResult,
  AdminSearchResult,
  BulkActionRequest,
  BulkActionResult,
  ExportRequest,
  ExportResult,
  ImportRequest,
  ImportResult,
  VersionHistoryQuery,
} from "./queries";
import type { AdminServiceResult } from "./result";
import type { INavigationRegistry, INavigationService } from "./navigation";
import type { IAdminStore } from "./store";
import type { AdminPlatformAdapterDependencies, AdminPlatformConfig } from "./integration";

/** Base admin module service — all modules implement this contract. */
export interface IAdminModuleService<T extends AdminEntity = AdminEntity> {
  readonly moduleId: AdminModuleId;
  readonly definition: AdminModuleDefinition;

  getById(entityId: EntityId, ctx: AdminOperationContext): Promise<AdminServiceResult<T>>;
  list(query: BaseAdminQuery, ctx: AdminOperationContext): Promise<AdminServiceResult<PaginatedResult<T>>>;
  search(term: string, query: BaseAdminQuery, ctx: AdminOperationContext): Promise<AdminServiceResult<AdminSearchResult<T>[]>>;
  create(input: Omit<T, "id" | "createdAt" | "updatedAt" | "deletedAt" | "deletedBy" | "isDeleted">, ctx: AdminOperationContext): Promise<AdminServiceResult<T>>;
  update(entityId: EntityId, patch: Partial<T>, ctx: AdminOperationContext): Promise<AdminServiceResult<T>>;
  softDelete(entityId: EntityId, ctx: AdminOperationContext): Promise<AdminServiceResult<T>>;
  restore(entityId: EntityId, ctx: AdminOperationContext): Promise<AdminServiceResult<T>>;
  bulkAction(request: BulkActionRequest, ctx: AdminOperationContext): Promise<AdminServiceResult<BulkActionResult>>;
  exportData(request: ExportRequest, ctx: AdminOperationContext): Promise<AdminServiceResult<ExportResult>>;
  importData(request: ImportRequest, ctx: AdminOperationContext): Promise<AdminServiceResult<ImportResult>>;
  getVersionHistory(query: VersionHistoryQuery, ctx: AdminOperationContext): Promise<AdminServiceResult<PaginatedResult<AdminEntityVersion<T>>>>;
  getAuditTrail(entityId: EntityId, query: BaseAdminQuery, ctx: AdminOperationContext): Promise<AdminServiceResult<PaginatedResult<AdminAuditEntry>>>;
}

/** Module registry contract. */
export interface IModuleRegistry {
  register(definition: AdminModuleDefinition, service: IAdminModuleService): void;
  get(moduleId: AdminModuleId): IAdminModuleService | undefined;
  getDefinition(moduleId: AdminModuleId): AdminModuleDefinition | undefined;
  list(): AdminModuleDefinition[];
  listByCategory(category: AdminModuleCategory): AdminModuleDefinition[];
  has(moduleId: AdminModuleId): boolean;
  getService<T extends AdminEntity>(moduleId: AdminModuleId): IAdminModuleService<T> | undefined;
}

/** Permission engine contract. */
export interface IPermissionEngine {
  check(context: AdminPermissionContext): Promise<AdminPermissionResult>;
  checkModuleAccess(actor: AdminActor, moduleId: AdminModuleId): Promise<AdminPermissionResult>;
  getRequiredPermissions(moduleId: AdminModuleId, action: string): string[];
  canPerform(actor: AdminActor, moduleId: AdminModuleId, action: string): Promise<boolean>;
}

/** Audit engine contract. */
export interface IAuditEngine {
  log(entry: Omit<AdminAuditEntry, "id" | "timestamp">): Promise<AdminAuditEntry>;
  list(query: BaseAdminQuery & { moduleId?: AdminModuleId; resourceId?: EntityId }): Promise<PaginatedResult<AdminAuditEntry>>;
  getById(entryId: EntityId): Promise<AdminAuditEntry | null>;
  getByResource(resourceType: string, resourceId: EntityId, query?: BaseAdminQuery): Promise<PaginatedResult<AdminAuditEntry>>;
}

/** Settings engine contract. */
export interface ISettingsEngine {
  get(key: string): Promise<AdminSetting | null>;
  set(key: string, value: unknown, actor: AdminActor, description?: string): Promise<AdminSetting>;
  list(query?: BaseAdminQuery): Promise<PaginatedResult<AdminSetting>>;
  delete(key: string, actor: AdminActor): Promise<boolean>;
  getByModule(moduleId: AdminModuleId): Promise<AdminSetting[]>;
}

/** Admin module service factory contract. */
export interface IAdminModuleFactory {
  create(definition: AdminModuleDefinition): IAdminModuleService;
  createAll(definitions: AdminModuleDefinition[]): Map<AdminModuleId, IAdminModuleService>;
}

/** Top-level admin platform service contract. */
export interface IAdminPlatformService {
  readonly modules: IModuleRegistry;
  readonly navigation: INavigationRegistry & INavigationService;
  readonly permissions: IPermissionEngine;
  readonly audit: IAuditEngine;
  readonly settings: ISettingsEngine;
  readonly factory: IAdminModuleFactory;

  getModule<T extends AdminEntity>(moduleId: AdminModuleId): AdminServiceResult<IAdminModuleService<T>>;
  getDashboardMetrics(ctx: AdminOperationContext): Promise<AdminServiceResult<AdminDashboardMetrics>>;
  initialize(): Promise<AdminServiceResult<{ moduleCount: number }>>;
  getConfig(): AdminPlatformConfig;
}

