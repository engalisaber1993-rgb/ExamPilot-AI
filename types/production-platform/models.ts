/**
 * Enterprise Production Readiness Platform — domain models.
 */

import type {
  AuditTimestamps,
  DeploymentTarget,
  EntityId,
  EnvironmentName,
  IsoTimestamp,
  LogLevel,
  MetricType,
  ServiceHealthStatus,
} from "./common";
import type {
  BackupStatus,
  DeploymentStatus,
  FeatureFlagStrategy,
  HealthProbeType,
  NotificationChannel,
  QueueHealthStatus,
  SecuritySeverity,
  TestSuiteType,
  WorkerStatus,
} from "./enums";

/** Environment configuration snapshot. */
export type EnvironmentConfig = {
  name: EnvironmentName;
  appUrl: string;
  databaseUrl?: string;
  redisUrl?: string;
  logLevel: LogLevel;
  enableMetrics: boolean;
  enableTracing: boolean;
  deploymentTarget: DeploymentTarget;
  region?: string;
  version: string;
};

/** Secret reference (value never stored in logs). */
export type SecretReference = {
  key: string;
  description?: string;
  rotationPolicyDays?: number;
  lastRotatedAt?: IsoTimestamp;
  expiresAt?: IsoTimestamp;
};

/** Health check component result. */
export type HealthComponentResult = {
  name: string;
  status: ServiceHealthStatus;
  latencyMs?: number;
  message?: string;
  details?: Record<string, unknown>;
};

/** Full health report. */
export type HealthReport = {
  status: ServiceHealthStatus;
  service: string;
  version: string;
  environment: EnvironmentName;
  timestamp: IsoTimestamp;
  uptimeSeconds: number;
  components: HealthComponentResult[];
  probeType: HealthProbeType;
};

/** Metric data point. */
export type MetricDataPoint = {
  name: string;
  type: MetricType;
  value: number;
  labels?: Record<string, string>;
  timestamp: IsoTimestamp;
  unit?: string;
};

/** Log entry. */
export type LogEntry = {
  id: EntityId;
  level: LogLevel;
  message: string;
  service: string;
  traceId?: string;
  spanId?: string;
  userId?: string;
  metadata?: Record<string, unknown>;
  timestamp: IsoTimestamp;
};

/** Performance snapshot. */
export type PerformanceSnapshot = {
  id: EntityId;
  endpoint?: string;
  operation?: string;
  durationMs: number;
  memoryUsageMb?: number;
  cpuPercent?: number;
  timestamp: IsoTimestamp;
};

/** Error tracking record. */
export type ErrorRecord = {
  id: EntityId;
  errorType: string;
  message: string;
  stack?: string;
  service: string;
  environment: EnvironmentName;
  userId?: string;
  requestId?: string;
  fingerprint?: string;
  count: number;
  firstSeenAt: IsoTimestamp;
  lastSeenAt: IsoTimestamp;
  resolved: boolean;
};

/** Audit log entry. */
export type AuditLogEntry = AuditTimestamps & {
  id: EntityId;
  action: string;
  actorId?: string;
  actorType: "user" | "system" | "service";
  resourceType: string;
  resourceId?: string;
  ipAddress?: string;
  userAgent?: string;
  outcome: "success" | "failure" | "denied";
  metadata?: Record<string, unknown>;
};

/** Rate limit rule. */
export type RateLimitRule = {
  id: EntityId;
  name: string;
  pathPattern: string;
  maxRequests: number;
  windowSeconds: number;
  enabled: boolean;
};

/** Rate limit check result. */
export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetAt: IsoTimestamp;
  ruleId?: EntityId;
};

/** Cache entry metadata. */
export type CacheEntry = {
  key: string;
  ttlSeconds: number;
  sizeBytes?: number;
  hitCount: number;
  createdAt: IsoTimestamp;
  expiresAt: IsoTimestamp;
};

/** Redis connection status. */
export type RedisConnectionStatus = {
  connected: boolean;
  host?: string;
  port?: number;
  latencyMs?: number;
  memoryUsedMb?: number;
  keyCount?: number;
};

/** Background worker definition. */
export type WorkerDefinition = {
  id: EntityId;
  name: string;
  queueName: string;
  status: WorkerStatus;
  concurrency: number;
  processedCount: number;
  failedCount: number;
  lastHeartbeatAt?: IsoTimestamp;
  startedAt?: IsoTimestamp;
};

/** Queue monitoring snapshot. */
export type QueueSnapshot = {
  name: string;
  status: QueueHealthStatus;
  pending: number;
  active: number;
  completed: number;
  failed: number;
  delayed: number;
  oldestJobAgeSeconds?: number;
  throughputPerMinute?: number;
  timestamp: IsoTimestamp;
};

/** Scheduled job definition. */
export type ScheduledJob = {
  id: EntityId;
  name: string;
  cronExpression: string;
  enabled: boolean;
  lastRunAt?: IsoTimestamp;
  nextRunAt?: IsoTimestamp;
  lastStatus?: "success" | "failure" | "skipped";
};

/** Notification dispatch request. */
export type NotificationDispatchRequest = {
  channel: NotificationChannel;
  recipient: string;
  templateId?: string;
  subject?: string;
  body: string;
  metadata?: Record<string, unknown>;
  priority?: "low" | "normal" | "high" | "critical";
};

/** Notification dispatch result. */
export type NotificationDispatchResult = {
  id: EntityId;
  channel: NotificationChannel;
  status: "queued" | "sent" | "failed" | "delivered";
  sentAt?: IsoTimestamp;
  error?: string;
};

/** File storage object metadata. */
export type StorageObject = {
  key: string;
  bucket: string;
  sizeBytes: number;
  contentType: string;
  etag?: string;
  url?: string;
  createdAt: IsoTimestamp;
};

/** CDN cache status. */
export type CdnCacheStatus = {
  path: string;
  cached: boolean;
  ttlSeconds?: number;
  hitRate?: number;
  edgeLocation?: string;
};

/** Backup job record. */
export type BackupJob = AuditTimestamps & {
  id: EntityId;
  name: string;
  status: BackupStatus;
  type: "full" | "incremental" | "differential";
  sizeBytes?: number;
  storageLocation?: string;
  checksum?: string;
  startedAt?: IsoTimestamp;
  completedAt?: IsoTimestamp;
  error?: string;
};

/** Restore job record. */
export type RestoreJob = AuditTimestamps & {
  id: EntityId;
  backupId: EntityId;
  status: BackupStatus;
  targetEnvironment: EnvironmentName;
  startedAt?: IsoTimestamp;
  completedAt?: IsoTimestamp;
  error?: string;
};

/** Disaster recovery plan. */
export type DisasterRecoveryPlan = {
  id: EntityId;
  name: string;
  rtoMinutes: number;
  rpoMinutes: number;
  primaryRegion: string;
  failoverRegion: string;
  steps: DisasterRecoveryStep[];
  lastTestedAt?: IsoTimestamp;
  lastTestResult?: "passed" | "failed";
};

export type DisasterRecoveryStep = {
  order: number;
  action: string;
  responsible: string;
  estimatedMinutes: number;
  automated: boolean;
};

/** Feature flag definition. */
export type FeatureFlag = {
  id: EntityId;
  key: string;
  name: string;
  description?: string;
  enabled: boolean;
  strategy: FeatureFlagStrategy;
  percentage?: number;
  allowedUserIds?: string[];
  environments?: EnvironmentName[];
};

/** Maintenance mode configuration. */
export type MaintenanceModeConfig = {
  enabled: boolean;
  message?: string;
  allowedIpAddresses?: string[];
  allowedUserIds?: string[];
  scheduledStartAt?: IsoTimestamp;
  scheduledEndAt?: IsoTimestamp;
};

/** Deployment configuration. */
export type DeploymentConfig = {
  id: EntityId;
  name: string;
  target: DeploymentTarget;
  version: string;
  replicas: number;
  environment: EnvironmentName;
  healthCheckPath: string;
  rollbackOnFailure: boolean;
};

/** Deployment record. */
export type DeploymentRecord = AuditTimestamps & {
  id: EntityId;
  configId: EntityId;
  status: DeploymentStatus;
  version: string;
  startedAt?: IsoTimestamp;
  completedAt?: IsoTimestamp;
  deployedBy?: string;
  error?: string;
};

/** Docker container status. */
export type DockerContainerStatus = {
  containerId: string;
  name: string;
  image: string;
  status: "running" | "stopped" | "restarting" | "paused";
  health: ServiceHealthStatus;
  startedAt?: IsoTimestamp;
};

/** Kubernetes pod status. */
export type KubernetesPodStatus = {
  name: string;
  namespace: string;
  phase: "Pending" | "Running" | "Succeeded" | "Failed" | "Unknown";
  ready: boolean;
  restarts: number;
  nodeName?: string;
};

/** Scaling policy. */
export type ScalingPolicy = {
  id: EntityId;
  name: string;
  minReplicas: number;
  maxReplicas: number;
  targetCpuPercent: number;
  targetMemoryPercent?: number;
  scaleUpCooldownSeconds: number;
  scaleDownCooldownSeconds: number;
  enabled: boolean;
};

/** Load balancer backend status. */
export type LoadBalancerBackend = {
  id: EntityId;
  address: string;
  port: number;
  weight: number;
  healthy: boolean;
  activeConnections: number;
};

/** WebSocket connection stats. */
export type WebSocketStats = {
  activeConnections: number;
  totalConnections: number;
  messagesPerSecond: number;
  averageLatencyMs: number;
  timestamp: IsoTimestamp;
};

/** Search index status. */
export type SearchIndexStatus = {
  indexName: string;
  documentCount: number;
  sizeBytes: number;
  lastIndexedAt?: IsoTimestamp;
  health: ServiceHealthStatus;
  pendingDocuments: number;
};

/** Analytics export job. */
export type AnalyticsExportJob = AuditTimestamps & {
  id: EntityId;
  format: "csv" | "json" | "parquet";
  dateRange: { from: IsoTimestamp; to: IsoTimestamp };
  status: BackupStatus;
  downloadUrl?: string;
  rowCount?: number;
};

/** System diagnostic report. */
export type DiagnosticReport = {
  id: EntityId;
  timestamp: IsoTimestamp;
  environment: EnvironmentName;
  version: string;
  checks: DiagnosticCheck[];
  overallStatus: ServiceHealthStatus;
};

export type DiagnosticCheck = {
  name: string;
  category: string;
  status: ServiceHealthStatus;
  message: string;
  details?: Record<string, unknown>;
};

/** Test suite definition for testing architecture. */
export type TestSuiteDefinition = {
  id: EntityId;
  name: string;
  type: TestSuiteType;
  path: string;
  timeoutMs: number;
  parallel: boolean;
  tags: string[];
};

/** Test run result. */
export type TestRunResult = {
  id: EntityId;
  suiteId: EntityId;
  suiteType: TestSuiteType;
  passed: number;
  failed: number;
  skipped: number;
  durationMs: number;
  startedAt: IsoTimestamp;
  completedAt: IsoTimestamp;
  coveragePercent?: number;
};

/** Security test checklist item. */
export type SecurityChecklistItem = {
  id: EntityId;
  category: string;
  check: string;
  severity: SecuritySeverity;
  passed: boolean;
  notes?: string;
  lastCheckedAt?: IsoTimestamp;
};

/** CI/CD pipeline run. */
export type PipelineRun = AuditTimestamps & {
  id: EntityId;
  pipelineName: string;
  branch: string;
  commitSha: string;
  status: DeploymentStatus;
  stages: PipelineStage[];
  startedAt?: IsoTimestamp;
  completedAt?: IsoTimestamp;
};

export type PipelineStage = {
  name: string;
  status: DeploymentStatus;
  durationMs?: number;
  logs?: string;
};
