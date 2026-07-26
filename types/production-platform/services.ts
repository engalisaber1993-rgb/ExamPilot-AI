/**
 * Enterprise Production Readiness Platform — service interface contracts.
 */

import type { EnvironmentName, PaginatedResult } from "./common";
import type { ProductionServiceResult } from "./result";
import type {
  AnalyticsExportJob,
  AuditLogEntry,
  BackupJob,
  CacheEntry,
  CdnCacheStatus,
  DiagnosticReport,
  DisasterRecoveryPlan,
  EnvironmentConfig,
  ErrorRecord,
  FeatureFlag,
  HealthReport,
  LogEntry,
  MaintenanceModeConfig,
  MetricDataPoint,
  NotificationDispatchRequest,
  NotificationDispatchResult,
  PerformanceSnapshot,
  QueueSnapshot,
  RateLimitResult,
  RateLimitRule,
  RedisConnectionStatus,
  RestoreJob,
  ScheduledJob,
  SearchIndexStatus,
  SecretReference,
  StorageObject,
  WebSocketStats,
  WorkerDefinition,
} from "./models";
import type {
  AuditQuery,
  BackupQuery,
  ErrorQuery,
  FeatureFlagQuery,
  LogQuery,
  MetricQuery,
  QueueQuery,
  WorkerQuery,
} from "./queries";
import type { HealthProbeType } from "./enums";
import type { ProductionAdapterDependencies } from "./integration";
import type { ITestingArchitectureService } from "./testing";
import type {
  ICicdService,
  IDeploymentConfigService,
  IDeploymentRecordService,
  IDockerService,
  IKubernetesService,
  ILoadBalancerService,
  IPipelineService,
  IScalingService,
} from "./deployment";
import type { IProductionEventBus } from "./events";
import type { IProductionStore } from "./store";

// ─── Configuration & Secrets ───────────────────────────────────────────────

export interface IConfigService {
  getEnvironment(): Promise<ProductionServiceResult<EnvironmentConfig>>;
  validate(): Promise<ProductionServiceResult<{ valid: boolean; errors: string[] }>>;
  reload(): Promise<ProductionServiceResult<EnvironmentConfig>>;
}

export interface ISecretsService {
  getSecret(key: string): Promise<ProductionServiceResult<string>>;
  listReferences(): Promise<ProductionServiceResult<SecretReference[]>>;
  rotate(key: string): Promise<ProductionServiceResult<SecretReference>>;
  validateAll(): Promise<ProductionServiceResult<{ valid: boolean; missing: string[] }>>;
}

// ─── Health & Monitoring ───────────────────────────────────────────────────

export interface IHealthCheckService {
  check(probeType?: HealthProbeType): Promise<ProductionServiceResult<HealthReport>>;
  checkComponent(name: string): Promise<ProductionServiceResult<HealthReport>>;
  getUptime(): Promise<ProductionServiceResult<{ seconds: number; startedAt: string }>>;
}

export interface IMonitoringService {
  getSystemOverview(): Promise<ProductionServiceResult<Record<string, unknown>>>;
  getAlerts(): Promise<ProductionServiceResult<{ id: string; severity: string; message: string }[]>>;
  acknowledgeAlert(alertId: string): Promise<ProductionServiceResult<void>>;
}

// ─── Logging & Metrics ─────────────────────────────────────────────────────

export interface ILoggingService {
  log(entry: Omit<LogEntry, "id" | "timestamp">): Promise<ProductionServiceResult<LogEntry>>;
  query(query: LogQuery): Promise<ProductionServiceResult<PaginatedResult<LogEntry>>>;
  getLevels(): Promise<ProductionServiceResult<string[]>>;
}

export interface IMetricsService {
  record(point: Omit<MetricDataPoint, "timestamp">): Promise<ProductionServiceResult<MetricDataPoint>>;
  query(query: MetricQuery): Promise<ProductionServiceResult<PaginatedResult<MetricDataPoint>>>;
  getSummary(): Promise<ProductionServiceResult<Record<string, number>>>;
}

export interface IPerformanceMonitorService {
  record(snapshot: Omit<PerformanceSnapshot, "id" | "timestamp">): Promise<ProductionServiceResult<PerformanceSnapshot>>;
  getSnapshots(limit?: number): Promise<ProductionServiceResult<PerformanceSnapshot[]>>;
  getP95(operation?: string): Promise<ProductionServiceResult<{ p95Ms: number; sampleCount: number }>>;
}

// ─── Error Tracking & Audit ──────────────────────────────────────────────────

export interface IErrorTrackingService {
  capture(error: Omit<ErrorRecord, "id" | "count" | "firstSeenAt" | "lastSeenAt" | "resolved">): Promise<ProductionServiceResult<ErrorRecord>>;
  query(query: ErrorQuery): Promise<ProductionServiceResult<PaginatedResult<ErrorRecord>>>;
  resolve(id: string): Promise<ProductionServiceResult<ErrorRecord>>;
  getUnresolvedCount(): Promise<ProductionServiceResult<number>>;
}

export interface IAuditMonitoringService {
  log(entry: Omit<AuditLogEntry, "id" | "createdAt" | "updatedAt">): Promise<ProductionServiceResult<AuditLogEntry>>;
  query(query: AuditQuery): Promise<ProductionServiceResult<PaginatedResult<AuditLogEntry>>>;
  export(query: AuditQuery): Promise<ProductionServiceResult<{ format: string; rowCount: number }>>;
}

// ─── Security & Rate Limiting ──────────────────────────────────────────────

export interface ISecurityHardeningService {
  getPolicy(): Promise<ProductionServiceResult<Record<string, unknown>>>;
  validateRequest(headers: Record<string, string>): Promise<ProductionServiceResult<{ allowed: boolean; violations: string[] }>>;
  getSecurityHeaders(): Promise<ProductionServiceResult<Record<string, string>>>;
  scan(): Promise<ProductionServiceResult<{ passed: number; failed: number; items: string[] }>>;
}

export interface IRateLimitingService {
  check(key: string, path: string): Promise<ProductionServiceResult<RateLimitResult>>;
  createRule(rule: Omit<RateLimitRule, "id">): Promise<ProductionServiceResult<RateLimitRule>>;
  listRules(): Promise<ProductionServiceResult<RateLimitRule[]>>;
  deleteRule(id: string): Promise<ProductionServiceResult<void>>;
}

// ─── API Gateway & Caching ─────────────────────────────────────────────────

export interface IApiGatewayService {
  route(request: { method: string; path: string; headers: Record<string, string> }): Promise<ProductionServiceResult<{ allowed: boolean; upstream?: string }>>;
  getRoutes(): Promise<ProductionServiceResult<{ path: string; upstream: string; methods: string[] }[]>>;
  getStats(): Promise<ProductionServiceResult<{ totalRequests: number; blockedRequests: number }>>;
}

export interface ICachingService {
  get(key: string): Promise<ProductionServiceResult<string | null>>;
  set(key: string, value: string, ttlSeconds: number): Promise<ProductionServiceResult<CacheEntry>>;
  delete(key: string): Promise<ProductionServiceResult<void>>;
  getStats(): Promise<ProductionServiceResult<{ hitRate: number; sizeBytes: number; entryCount: number }>>;
  invalidatePattern(pattern: string): Promise<ProductionServiceResult<{ deleted: number }>>;
}

export interface IRedisIntegrationService {
  getStatus(): Promise<ProductionServiceResult<RedisConnectionStatus>>;
  ping(): Promise<ProductionServiceResult<{ latencyMs: number }>>;
  getInfo(): Promise<ProductionServiceResult<Record<string, unknown>>>;
}

// ─── Workers, Queues & Scheduler ─────────────────────────────────────────────

export interface IBackgroundWorkerManagerService {
  register(worker: Omit<WorkerDefinition, "id" | "processedCount" | "failedCount">): Promise<ProductionServiceResult<WorkerDefinition>>;
  start(id: string): Promise<ProductionServiceResult<WorkerDefinition>>;
  stop(id: string): Promise<ProductionServiceResult<WorkerDefinition>>;
  list(query?: WorkerQuery): Promise<ProductionServiceResult<PaginatedResult<WorkerDefinition>>>;
  heartbeat(id: string): Promise<ProductionServiceResult<void>>;
}

export interface IQueueMonitoringService {
  getSnapshot(queueName: string): Promise<ProductionServiceResult<QueueSnapshot>>;
  listSnapshots(query?: QueueQuery): Promise<ProductionServiceResult<QueueSnapshot[]>>;
  getAlerts(): Promise<ProductionServiceResult<{ queue: string; message: string; severity: string }[]>>;
}

export interface ISchedulerService {
  schedule(job: Omit<ScheduledJob, "id">): Promise<ProductionServiceResult<ScheduledJob>>;
  cancel(id: string): Promise<ProductionServiceResult<void>>;
  list(): Promise<ProductionServiceResult<ScheduledJob[]>>;
  trigger(id: string): Promise<ProductionServiceResult<ScheduledJob>>;
}

// ─── Notifications ───────────────────────────────────────────────────────────

export interface INotificationDispatcherService {
  dispatch(request: NotificationDispatchRequest): Promise<ProductionServiceResult<NotificationDispatchResult>>;
  dispatchBatch(requests: NotificationDispatchRequest[]): Promise<ProductionServiceResult<NotificationDispatchResult[]>>;
  getStats(): Promise<ProductionServiceResult<Record<string, number>>>;
}

export interface IEmailService {
  send(to: string, subject: string, body: string): Promise<ProductionServiceResult<NotificationDispatchResult>>;
  getProviderStatus(): Promise<ProductionServiceResult<{ provider: string; healthy: boolean }>>;
}

export interface ISmsService {
  send(to: string, message: string): Promise<ProductionServiceResult<NotificationDispatchResult>>;
  getProviderStatus(): Promise<ProductionServiceResult<{ provider: string; healthy: boolean }>>;
}

export interface IPushNotificationService {
  send(deviceToken: string, title: string, body: string): Promise<ProductionServiceResult<NotificationDispatchResult>>;
  getProviderStatus(): Promise<ProductionServiceResult<{ provider: string; healthy: boolean }>>;
}

// ─── Storage & CDN ───────────────────────────────────────────────────────────

export interface IFileStorageService {
  upload(key: string, content: Buffer, contentType: string): Promise<ProductionServiceResult<StorageObject>>;
  download(key: string): Promise<ProductionServiceResult<Buffer>>;
  delete(key: string): Promise<ProductionServiceResult<void>>;
  list(prefix?: string): Promise<ProductionServiceResult<StorageObject[]>>;
}

export interface ICdnService {
  purge(path: string): Promise<ProductionServiceResult<{ purged: boolean }>>;
  getCacheStatus(path: string): Promise<ProductionServiceResult<CdnCacheStatus>>;
  getStats(): Promise<ProductionServiceResult<{ hitRate: number; bandwidthGb: number }>>;
}

// ─── Backup, Restore & DR ────────────────────────────────────────────────────

export interface IBackupEngineService {
  createBackup(name: string, type: "full" | "incremental" | "differential"): Promise<ProductionServiceResult<BackupJob>>;
  getBackup(id: string): Promise<ProductionServiceResult<BackupJob>>;
  listBackups(query?: BackupQuery): Promise<ProductionServiceResult<PaginatedResult<BackupJob>>>;
  deleteBackup(id: string): Promise<ProductionServiceResult<void>>;
}

export interface IRestoreEngineService {
  restore(backupId: string, targetEnvironment: EnvironmentName): Promise<ProductionServiceResult<RestoreJob>>;
  getRestore(id: string): Promise<ProductionServiceResult<RestoreJob>>;
  listRestores(): Promise<ProductionServiceResult<RestoreJob[]>>;
}

export interface IDisasterRecoveryService {
  getPlan(): Promise<ProductionServiceResult<DisasterRecoveryPlan>>;
  testFailover(): Promise<ProductionServiceResult<{ passed: boolean; durationMs: number; steps: string[] }>>;
  getStatus(): Promise<ProductionServiceResult<{ primaryHealthy: boolean; failoverReady: boolean }>>;
}

// ─── Feature Flags & Maintenance ─────────────────────────────────────────────

export interface IFeatureFlagsService {
  isEnabled(key: string, context?: { userId?: string; environment?: EnvironmentName }): Promise<ProductionServiceResult<boolean>>;
  getFlag(key: string): Promise<ProductionServiceResult<FeatureFlag>>;
  setFlag(flag: FeatureFlag): Promise<ProductionServiceResult<FeatureFlag>>;
  list(query?: FeatureFlagQuery): Promise<ProductionServiceResult<PaginatedResult<FeatureFlag>>>;
  delete(id: string): Promise<ProductionServiceResult<void>>;
}

export interface IMaintenanceModeService {
  getConfig(): Promise<ProductionServiceResult<MaintenanceModeConfig>>;
  enable(message?: string): Promise<ProductionServiceResult<MaintenanceModeConfig>>;
  disable(): Promise<ProductionServiceResult<MaintenanceModeConfig>>;
  isActive(): Promise<ProductionServiceResult<boolean>>;
  checkAccess(ipAddress?: string, userId?: string): Promise<ProductionServiceResult<{ allowed: boolean }>>;
}

// ─── WebSocket, Search & Analytics ─────────────────────────────────────────

export interface IWebSocketInfrastructureService {
  getStats(): Promise<ProductionServiceResult<WebSocketStats>>;
  getConnectionCount(): Promise<ProductionServiceResult<number>>;
  broadcast(channel: string, message: string): Promise<ProductionServiceResult<{ delivered: number }>>;
}

export interface ISearchIndexService {
  getStatus(indexName?: string): Promise<ProductionServiceResult<SearchIndexStatus[]>>;
  reindex(indexName: string): Promise<ProductionServiceResult<{ jobId: string }>>;
  getDocumentCount(indexName: string): Promise<ProductionServiceResult<number>>;
}

export interface IAnalyticsExportService {
  createExport(format: "csv" | "json" | "parquet", from: string, to: string): Promise<ProductionServiceResult<AnalyticsExportJob>>;
  getExport(id: string): Promise<ProductionServiceResult<AnalyticsExportJob>>;
  listExports(): Promise<ProductionServiceResult<AnalyticsExportJob[]>>;
}

// ─── Diagnostics ─────────────────────────────────────────────────────────────

export interface ISystemDiagnosticsService {
  runDiagnostics(): Promise<ProductionServiceResult<DiagnosticReport>>;
  getCheck(name: string): Promise<ProductionServiceResult<import("./models").DiagnosticCheck>>;
  getHistory(limit?: number): Promise<ProductionServiceResult<DiagnosticReport[]>>;
}

// ─── Service Registry ────────────────────────────────────────────────────────

export interface IProductionServiceRegistry {
  register<T>(id: string, service: T): void;
  get<T>(id: string): T;
  has(id: string): boolean;
  list(): string[];
  clear(): void;
}

// ─── Top-Level Orchestrator ──────────────────────────────────────────────────

export type ProductionPlatformConfig = {
  serviceName: string;
  version: string;
  environment: EnvironmentName;
  logLevel: import("./common").LogLevel;
  enableMetrics: boolean;
  enableAudit: boolean;
  enableRateLimiting: boolean;
  healthCheckIntervalSeconds: number;
  backupRetentionDays: number;
};

export const DEFAULT_PRODUCTION_PLATFORM_CONFIG: ProductionPlatformConfig = {
  serviceName: "exampilot-ai",
  version: "0.1.0",
  environment: "development",
  logLevel: "info",
  enableMetrics: true,
  enableAudit: true,
  enableRateLimiting: true,
  healthCheckIntervalSeconds: 30,
  backupRetentionDays: 30,
};

export type ProductionPlatformDependencies = {
  config?: ProductionPlatformConfig;
  store?: IProductionStore;
  eventBus?: IProductionEventBus;
  registry?: IProductionServiceRegistry;
  adapters?: ProductionAdapterDependencies;
  configService?: IConfigService;
  secretsService?: ISecretsService;
  healthCheckService?: IHealthCheckService;
  monitoringService?: IMonitoringService;
  loggingService?: ILoggingService;
  metricsService?: IMetricsService;
  performanceMonitorService?: IPerformanceMonitorService;
  errorTrackingService?: IErrorTrackingService;
  auditMonitoringService?: IAuditMonitoringService;
  securityHardeningService?: ISecurityHardeningService;
  rateLimitingService?: IRateLimitingService;
  apiGatewayService?: IApiGatewayService;
  cachingService?: ICachingService;
  redisIntegrationService?: IRedisIntegrationService;
  workerManagerService?: IBackgroundWorkerManagerService;
  queueMonitoringService?: IQueueMonitoringService;
  schedulerService?: ISchedulerService;
  notificationDispatcherService?: INotificationDispatcherService;
  emailService?: IEmailService;
  smsService?: ISmsService;
  pushNotificationService?: IPushNotificationService;
  fileStorageService?: IFileStorageService;
  cdnService?: ICdnService;
  backupEngineService?: IBackupEngineService;
  restoreEngineService?: IRestoreEngineService;
  disasterRecoveryService?: IDisasterRecoveryService;
  featureFlagsService?: IFeatureFlagsService;
  maintenanceModeService?: IMaintenanceModeService;
  deploymentConfigService?: IDeploymentConfigService;
  deploymentRecordService?: IDeploymentRecordService;
  dockerService?: IDockerService;
  cicdService?: ICicdService;
  kubernetesService?: IKubernetesService;
  scalingService?: IScalingService;
  loadBalancerService?: ILoadBalancerService;
  pipelineService?: IPipelineService;
  websocketService?: IWebSocketInfrastructureService;
  searchIndexService?: ISearchIndexService;
  analyticsExportService?: IAnalyticsExportService;
  diagnosticsService?: ISystemDiagnosticsService;
  testingArchitectureService?: ITestingArchitectureService;
};

export interface IProductionPlatformService {
  readonly config: ProductionPlatformConfig;
  readonly registry: IProductionServiceRegistry;
  readonly configService: IConfigService;
  readonly secretsService: ISecretsService;
  readonly healthCheck: IHealthCheckService;
  readonly monitoring: IMonitoringService;
  readonly logging: ILoggingService;
  readonly metrics: IMetricsService;
  readonly performance: IPerformanceMonitorService;
  readonly errorTracking: IErrorTrackingService;
  readonly audit: IAuditMonitoringService;
  readonly security: ISecurityHardeningService;
  readonly rateLimiting: IRateLimitingService;
  readonly apiGateway: IApiGatewayService;
  readonly caching: ICachingService;
  readonly redis: IRedisIntegrationService;
  readonly workerManager: IBackgroundWorkerManagerService;
  readonly queueMonitoring: IQueueMonitoringService;
  readonly scheduler: ISchedulerService;
  readonly notificationDispatcher: INotificationDispatcherService;
  readonly email: IEmailService;
  readonly sms: ISmsService;
  readonly pushNotification: IPushNotificationService;
  readonly fileStorage: IFileStorageService;
  readonly cdn: ICdnService;
  readonly backup: IBackupEngineService;
  readonly restore: IRestoreEngineService;
  readonly disasterRecovery: IDisasterRecoveryService;
  readonly featureFlags: IFeatureFlagsService;
  readonly maintenanceMode: IMaintenanceModeService;
  readonly deploymentConfig: IDeploymentConfigService;
  readonly deploymentRecords: IDeploymentRecordService;
  readonly docker: IDockerService;
  readonly cicd: ICicdService;
  readonly kubernetes: IKubernetesService;
  readonly scaling: IScalingService;
  readonly loadBalancer: ILoadBalancerService;
  readonly pipeline: IPipelineService;
  readonly websocket: IWebSocketInfrastructureService;
  readonly searchIndex: ISearchIndexService;
  readonly analyticsExport: IAnalyticsExportService;
  readonly diagnostics: ISystemDiagnosticsService;
  readonly testing: ITestingArchitectureService;
  initialize(): Promise<ProductionServiceResult<void>>;
  shutdown(): Promise<ProductionServiceResult<void>>;
  getProductionReadiness(): Promise<ProductionServiceResult<{ score: number; checks: { name: string; passed: boolean }[] }>>;
}

export type FeatureFlagFactoryInput = Omit<FeatureFlag, "id">;
export type BackupFactoryInput = { name: string; type: "full" | "incremental" | "differential" };
export type WorkerFactoryInput = Omit<WorkerDefinition, "id" | "processedCount" | "failedCount" | "lastHeartbeatAt" | "startedAt">;
