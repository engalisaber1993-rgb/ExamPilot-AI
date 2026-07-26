/**
 * Enterprise Production Readiness Platform — shared enumerations.
 */

/** Registered production service identifiers. */
export enum ProductionServiceId {
  CONFIG = "config",
  SECRETS = "secrets",
  HEALTH_CHECK = "healthCheck",
  MONITORING = "monitoring",
  LOGGING = "logging",
  METRICS = "metrics",
  PERFORMANCE = "performance",
  ERROR_TRACKING = "errorTracking",
  AUDIT = "audit",
  SECURITY = "security",
  RATE_LIMITING = "rateLimiting",
  API_GATEWAY = "apiGateway",
  CACHING = "caching",
  REDIS = "redis",
  WORKER_MANAGER = "workerManager",
  QUEUE_MONITORING = "queueMonitoring",
  SCHEDULER = "scheduler",
  NOTIFICATION_DISPATCHER = "notificationDispatcher",
  EMAIL = "email",
  SMS = "sms",
  PUSH_NOTIFICATION = "pushNotification",
  FILE_STORAGE = "fileStorage",
  CDN = "cdn",
  BACKUP = "backup",
  RESTORE = "restore",
  DISASTER_RECOVERY = "disasterRecovery",
  FEATURE_FLAGS = "featureFlags",
  MAINTENANCE_MODE = "maintenanceMode",
  DEPLOYMENT = "deployment",
  DOCKER = "docker",
  CICD = "cicd",
  KUBERNETES = "kubernetes",
  SCALING = "scaling",
  LOAD_BALANCER = "loadBalancer",
  WEBSOCKET = "websocket",
  SEARCH_INDEX = "searchIndex",
  ANALYTICS_EXPORT = "analyticsExport",
  DIAGNOSTICS = "diagnostics",
}

/** Production platform event types. */
export enum ProductionEventType {
  HEALTH_CHECK_COMPLETED = "HealthCheckCompleted",
  HEALTH_DEGRADED = "HealthDegraded",
  METRIC_RECORDED = "MetricRecorded",
  ERROR_CAPTURED = "ErrorCaptured",
  AUDIT_LOGGED = "AuditLogged",
  RATE_LIMIT_TRIGGERED = "RateLimitTriggered",
  BACKUP_STARTED = "BackupStarted",
  BACKUP_COMPLETED = "BackupCompleted",
  BACKUP_FAILED = "BackupFailed",
  RESTORE_STARTED = "RestoreStarted",
  RESTORE_COMPLETED = "RestoreCompleted",
  MAINTENANCE_ENABLED = "MaintenanceEnabled",
  MAINTENANCE_DISABLED = "MaintenanceDisabled",
  FEATURE_FLAG_CHANGED = "FeatureFlagChanged",
  DEPLOYMENT_STARTED = "DeploymentStarted",
  DEPLOYMENT_COMPLETED = "DeploymentCompleted",
  WORKER_STARTED = "WorkerStarted",
  WORKER_STOPPED = "WorkerStopped",
  QUEUE_BACKLOG = "QueueBacklog",
  SECURITY_ALERT = "SecurityAlert",
  NOTIFICATION_DISPATCHED = "NotificationDispatched",
}

/** Health check probe types. */
export enum HealthProbeType {
  LIVENESS = "liveness",
  READINESS = "readiness",
  STARTUP = "startup",
}

/** Backup status lifecycle. */
export enum BackupStatus {
  PENDING = "pending",
  IN_PROGRESS = "in_progress",
  COMPLETED = "completed",
  FAILED = "failed",
  EXPIRED = "expired",
}

/** Deployment status lifecycle. */
export enum DeploymentStatus {
  PENDING = "pending",
  IN_PROGRESS = "in_progress",
  SUCCEEDED = "succeeded",
  FAILED = "failed",
  ROLLED_BACK = "rolled_back",
}

/** Worker status. */
export enum WorkerStatus {
  IDLE = "idle",
  RUNNING = "running",
  PAUSED = "paused",
  STOPPED = "stopped",
  ERROR = "error",
}

/** Queue health status. */
export enum QueueHealthStatus {
  HEALTHY = "healthy",
  DEGRADED = "degraded",
  CRITICAL = "critical",
}

/** Security severity levels. */
export enum SecuritySeverity {
  LOW = "low",
  MEDIUM = "medium",
  HIGH = "high",
  CRITICAL = "critical",
}

/** Notification channel types. */
export enum NotificationChannel {
  EMAIL = "email",
  SMS = "sms",
  PUSH = "push",
  WEBHOOK = "webhook",
}

/** Feature flag evaluation strategy. */
export enum FeatureFlagStrategy {
  BOOLEAN = "boolean",
  PERCENTAGE = "percentage",
  USER_LIST = "user_list",
  ENVIRONMENT = "environment",
}

/** Test suite types for testing architecture. */
export enum TestSuiteType {
  UNIT = "unit",
  INTEGRATION = "integration",
  E2E = "e2e",
  PERFORMANCE = "performance",
  LOAD = "load",
  SECURITY = "security",
}
