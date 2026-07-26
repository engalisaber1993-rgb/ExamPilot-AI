/**
 * Enterprise Admin Platform — enumerations and canonical constants.
 */

/** All registered admin module identifiers. */
export enum AdminModuleId {
  DASHBOARD = "dashboard",
  USERS = "users",
  ORGANIZATIONS = "organizations",
  ROLES = "roles",
  PERMISSIONS = "permissions",
  SUBSCRIPTIONS = "subscriptions",
  PAYMENTS = "payments",
  INVOICES = "invoices",
  COUPONS = "coupons",
  PROGRAMS = "programs",
  CERTIFICATIONS = "certifications",
  DOMAINS = "domains",
  TOPICS = "topics",
  LESSONS = "lessons",
  RESOURCES = "resources",
  UPLOADS = "uploads",
  QUESTION_BANK = "questionBank",
  FLASHCARDS = "flashcards",
  MOCK_EXAMS = "mockExams",
  KNOWLEDGE_GRAPH = "knowledgeGraph",
  AI_PROVIDERS = "aiProviders",
  AI_PROCESSING_JOBS = "aiProcessingJobs",
  BACKGROUND_WORKERS = "backgroundWorkers",
  QUEUES = "queues",
  ANALYTICS = "analytics",
  REPORTS = "reports",
  NOTIFICATIONS = "notifications",
  MARKETPLACE = "marketplace",
  COMMUNITY = "community",
  MODERATION = "moderation",
  REVIEWS = "reviews",
  RATINGS = "ratings",
  BADGES = "badges",
  ACHIEVEMENTS = "achievements",
  AUDIT_LOGS = "auditLogs",
  SECURITY_CENTER = "securityCenter",
  API_KEYS = "apiKeys",
  INTEGRATIONS = "integrations",
  SYSTEM_HEALTH = "systemHealth",
  MONITORING = "monitoring",
  FEATURE_FLAGS = "featureFlags",
  LOCALIZATION = "localization",
  TRANSLATION = "translation",
  EMAIL_TEMPLATES = "emailTemplates",
  STORAGE = "storage",
  BACKUP = "backup",
  DISASTER_RECOVERY = "disasterRecovery",
  PLATFORM_SETTINGS = "platformSettings",
}

/** Navigation grouping for admin modules. */
export enum AdminModuleCategory {
  OVERVIEW = "overview",
  IDENTITY = "identity",
  BILLING = "billing",
  CONTENT = "content",
  ASSESSMENT = "assessment",
  AI = "ai",
  OPERATIONS = "operations",
  ANALYTICS = "analytics",
  COMMUNITY = "community",
  GAMIFICATION = "gamification",
  SECURITY = "security",
  INTEGRATIONS = "integrations",
  INFRASTRUCTURE = "infrastructure",
  CONFIGURATION = "configuration",
}

/** Admin module capability flags. */
export enum AdminCapability {
  SEARCH = "search",
  FILTER = "filter",
  SORT = "sort",
  PAGINATE = "paginate",
  BULK_ACTIONS = "bulkActions",
  EXPORT = "export",
  IMPORT = "import",
  PERMISSIONS = "permissions",
  AUDIT_LOGS = "auditLogs",
  SOFT_DELETE = "softDelete",
  VERSION_HISTORY = "versionHistory",
}

/** Bulk action types supported by admin modules. */
export enum AdminBulkAction {
  DELETE = "delete",
  RESTORE = "restore",
  ARCHIVE = "archive",
  PUBLISH = "publish",
  UNPUBLISH = "unpublish",
  ACTIVATE = "activate",
  DEACTIVATE = "deactivate",
  EXPORT = "export",
  ASSIGN = "assign",
  TAG = "tag",
}

/** Export format options. */
export enum AdminExportFormat {
  JSON = "json",
  CSV = "csv",
  XLSX = "xlsx",
}

/** Import mode options. */
export enum AdminImportMode {
  CREATE = "create",
  UPDATE = "update",
  UPSERT = "upsert",
}

/** Audit action types for admin operations. */
export enum AdminAuditAction {
  CREATE = "create",
  READ = "read",
  UPDATE = "update",
  DELETE = "delete",
  RESTORE = "restore",
  EXPORT = "export",
  IMPORT = "import",
  BULK_ACTION = "bulkAction",
  PERMISSION_CHANGE = "permissionChange",
  SETTINGS_CHANGE = "settingsChange",
}

/** Admin permission slugs scoped to modules. */
export const ADMIN_MODULE_PERMISSIONS = {
  VIEW: "admin:module:view",
  CREATE: "admin:module:create",
  UPDATE: "admin:module:update",
  DELETE: "admin:module:delete",
  EXPORT: "admin:module:export",
  IMPORT: "admin:module:import",
  BULK: "admin:module:bulk",
  AUDIT: "admin:module:audit",
} as const;

export type AdminModulePermissionSlug =
  (typeof ADMIN_MODULE_PERMISSIONS)[keyof typeof ADMIN_MODULE_PERMISSIONS];
