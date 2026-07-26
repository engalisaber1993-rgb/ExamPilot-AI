/**
 * Enterprise Admin Platform — type barrel.
 */

export type {
  EntityId,
  IsoTimestamp,
  AdminActor,
  SoftDeleteMeta,
  VersionRecord,
  AdminTimestamps,
} from "./common";

export {
  AdminModuleId,
  AdminModuleCategory,
  AdminCapability,
  AdminBulkAction,
  AdminExportFormat,
  AdminImportMode,
  AdminAuditAction,
  ADMIN_MODULE_PERMISSIONS,
} from "./enums";

export type { AdminModulePermissionSlug } from "./enums";

export type {
  AdminEntity,
  AdminModuleDefinition,
  AdminNavigationItem,
  AdminNavigationGroup,
  AdminAuditEntry,
  AdminSetting,
  AdminPermissionContext,
  AdminPermissionResult,
  AdminDashboardMetrics,
  AdminOperationContext,
  AdminEntityVersion,
} from "./models";

export type {
  SortDirection,
  PaginationParams,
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

export type {
  AdminServiceResult,
  AdminServiceError,
} from "./result";

export {
  AdminErrorCode,
  adminSuccess,
  adminFailure,
  createAdminError,
} from "./result";

export type { IAdminStore, IAdminModuleStore } from "./store";

export type {
  INavigationRegistry,
  INavigationService,
} from "./navigation";

export type {
  AdminPlatformAdapterDependencies,
  AdminPlatformConfig,
  AdminPlatformDependencies,
} from "./integration";

export { DEFAULT_ADMIN_PLATFORM_CONFIG } from "./integration";

export type {
  IAdminModuleService,
  IModuleRegistry,
  IPermissionEngine,
  IAuditEngine,
  ISettingsEngine,
  IAdminModuleFactory,
  IAdminPlatformService,
} from "./services";
