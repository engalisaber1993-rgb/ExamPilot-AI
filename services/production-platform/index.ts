/**
 * Enterprise Production Readiness Platform — service barrel export.
 */

export {
  productionPlatformService,
  createProductionPlatformService,
  type ProductionPlatformDependencies,
} from "./production-platform.service";

export {
  productionServiceRegistry,
  createProductionServiceRegistry,
} from "./registry/production-service.registry";

export {
  productionEventBus,
  createProductionEventBus,
} from "./events/production-event-bus";

export {
  inMemoryProductionStore,
  createInMemoryProductionStore,
} from "./store/in-memory-production.store";

export {
  createFeatureFlag,
  createBackupJob,
  createWorkerDefinition,
  createDefaultFeatureFlags,
  createDefaultWorkers,
} from "./factory/production.factory";

export {
  createProductionPlatformIntegrationAdapter,
  createProductionPlatformAdapter,
} from "./adapters/platform-integration.adapter";

export {
  createConfigService,
  createSecretsService,
  configService,
  secretsService,
} from "./services/config-secrets.service";

export {
  createHealthCheckService,
  createMonitoringService,
  createDiagnosticsService,
  healthCheckService,
  monitoringService,
  diagnosticsService,
} from "./services/health-monitoring.service";

export {
  createLoggingService,
  createMetricsService,
  createPerformanceMonitorService,
  loggingService,
  metricsService,
  performanceMonitorService,
} from "./services/logging-metrics.service";

export {
  createErrorTrackingService,
  createAuditMonitoringService,
  errorTrackingService,
  auditMonitoringService,
} from "./services/error-audit.service";

export {
  createSecurityHardeningService,
  createRateLimitingService,
  createApiGatewayService,
  securityHardeningService,
  rateLimitingService,
  apiGatewayService,
} from "./services/security-rate-limit.service";

export {
  createCachingService,
  createRedisIntegrationService,
  cachingService,
  redisIntegrationService,
} from "./services/caching-redis.service";

export {
  createWorkerManagerService,
  createQueueMonitoringService,
  createSchedulerService,
  workerManagerService,
  queueMonitoringService,
  schedulerService,
} from "./services/worker-queue-scheduler.service";

export {
  createNotificationDispatcherService,
  createEmailService,
  createSmsService,
  createPushNotificationService,
  notificationDispatcherService,
  emailService,
  smsService,
  pushNotificationService,
} from "./services/notification.service";

export {
  createFileStorageService,
  createCdnService,
  fileStorageService,
  cdnService,
} from "./services/storage-cdn.service";

export {
  createBackupEngineService,
  createRestoreEngineService,
  createDisasterRecoveryService,
  backupEngineService,
  restoreEngineService,
  disasterRecoveryService,
} from "./services/backup-restore-dr.service";

export {
  createFeatureFlagsService,
  createMaintenanceModeService,
  featureFlagsService,
  maintenanceModeService,
} from "./services/feature-maintenance.service";

export {
  createDeploymentConfigService,
  createDeploymentRecordService,
  createDockerService,
  createKubernetesService,
  createCicdService,
  createPipelineService,
  createScalingService,
  createLoadBalancerService,
  deploymentConfigService,
  deploymentRecordService,
  dockerService,
  kubernetesService,
  cicdService,
  pipelineService,
  scalingService,
  loadBalancerService,
} from "./services/deployment.service";

export {
  createWebSocketInfrastructureService,
  createSearchIndexService,
  createAnalyticsExportService,
  websocketInfrastructureService,
  searchIndexService,
  analyticsExportService,
} from "./services/websocket-search-analytics.service";

export {
  createTestingArchitectureService,
  createUnitTestingService,
  createIntegrationTestingService,
  createE2eTestingService,
  createPerformanceTestingService,
  createLoadTestingService,
  createSecurityTestingService,
  testingArchitectureService,
} from "./testing/testing.service";

export {
  createServiceError,
  success as productionSuccess,
  failure as productionFailure,
  generateEntityId,
  generateEventId,
  nowIso,
  paginate,
  getUptimeSeconds,
  getStartTime,
} from "./utils/production.utils";

export { DEFAULT_PRODUCTION_PLATFORM_CONFIG } from "@/types/production-platform";
