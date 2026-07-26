/**
 * Enterprise Production Readiness Platform — top-level orchestrator service.
 * Dependency injection factory for all production infrastructure modules.
 */

import type {
  IProductionPlatformService,
  ProductionPlatformDependencies,
} from "@/types/production-platform";
import {
  DEFAULT_PRODUCTION_PLATFORM_CONFIG,
  ProductionServiceId,
} from "@/types/production-platform";

import { createProductionPlatformAdapter } from "./adapters/platform-integration.adapter";
import { createDefaultFeatureFlags, createDefaultWorkers } from "./factory/production.factory";
import {
  productionEventBus,
  createProductionEventBus,
} from "./events/production-event-bus";
import {
  productionServiceRegistry,
  createProductionServiceRegistry,
} from "./registry/production-service.registry";
import {
  createInMemoryProductionStore,
} from "./store/in-memory-production.store";
import { prismaProductionStore } from "@/lib/repositories/default-stores";
import { createConfigService, createSecretsService } from "./services/config-secrets.service";
import {
  createHealthCheckService,
  createMonitoringService,
  createDiagnosticsService,
} from "./services/health-monitoring.service";
import {
  createLoggingService,
  createMetricsService,
  createPerformanceMonitorService,
} from "./services/logging-metrics.service";
import {
  createErrorTrackingService,
  createAuditMonitoringService,
} from "./services/error-audit.service";
import {
  createSecurityHardeningService,
  createRateLimitingService,
  createApiGatewayService,
} from "./services/security-rate-limit.service";
import {
  createCachingService,
  createRedisIntegrationService,
} from "./services/caching-redis.service";
import {
  createWorkerManagerService,
  createQueueMonitoringService,
  createSchedulerService,
} from "./services/worker-queue-scheduler.service";
import {
  createNotificationDispatcherService,
  createEmailService,
  createSmsService,
  createPushNotificationService,
} from "./services/notification.service";
import {
  createFileStorageService,
  createCdnService,
} from "./services/storage-cdn.service";
import {
  createBackupEngineService,
  createRestoreEngineService,
  createDisasterRecoveryService,
} from "./services/backup-restore-dr.service";
import {
  createFeatureFlagsService,
  createMaintenanceModeService,
} from "./services/feature-maintenance.service";
import {
  createDeploymentConfigService,
  createDeploymentRecordService,
  createDockerService,
  createKubernetesService,
  createCicdService,
  createPipelineService,
  createScalingService,
  createLoadBalancerService,
} from "./services/deployment.service";
import {
  createWebSocketInfrastructureService,
  createSearchIndexService,
  createAnalyticsExportService,
} from "./services/websocket-search-analytics.service";
import { createTestingArchitectureService } from "./testing/testing.service";
import { success } from "./utils/production.utils";

export type { ProductionPlatformDependencies };

export function createProductionPlatformService(
  deps: ProductionPlatformDependencies = {}
): IProductionPlatformService {
  const config = deps.config ?? DEFAULT_PRODUCTION_PLATFORM_CONFIG;
  const store = deps.store ?? prismaProductionStore;
  const eventBus = deps.eventBus ?? productionEventBus;
  const registry = deps.registry ?? productionServiceRegistry;
  const platformAdapter = createProductionPlatformAdapter(deps.adapters);

  const configService = deps.configService ?? createConfigService({ platformConfig: config });
  const secretsService = deps.secretsService ?? createSecretsService();
  const healthCheck = deps.healthCheckService ?? createHealthCheckService({ platformConfig: config, platformAdapter });
  const monitoring = deps.monitoringService ?? createMonitoringService();
  const logging = deps.loggingService ?? createLoggingService({ store });
  const metrics = deps.metricsService ?? createMetricsService({ store });
  const performance = deps.performanceMonitorService ?? createPerformanceMonitorService();
  const errorTracking = deps.errorTrackingService ?? createErrorTrackingService({ store });
  const audit = deps.auditMonitoringService ?? createAuditMonitoringService({ store });
  const security = deps.securityHardeningService ?? createSecurityHardeningService();
  const rateLimiting = deps.rateLimitingService ?? createRateLimitingService({ store });
  const apiGateway = deps.apiGatewayService ?? createApiGatewayService();
  const caching = deps.cachingService ?? createCachingService();
  const redis = deps.redisIntegrationService ?? createRedisIntegrationService();
  const workerManager = deps.workerManagerService ?? createWorkerManagerService({ store, platformAdapter });
  const queueMonitoring = deps.queueMonitoringService ?? createQueueMonitoringService({ platformAdapter });
  const scheduler = deps.schedulerService ?? createSchedulerService({ store });
  const notificationDispatcher = deps.notificationDispatcherService ?? createNotificationDispatcherService();
  const email = deps.emailService ?? createEmailService();
  const sms = deps.smsService ?? createSmsService();
  const pushNotification = deps.pushNotificationService ?? createPushNotificationService();
  const fileStorage = deps.fileStorageService ?? createFileStorageService();
  const cdn = deps.cdnService ?? createCdnService();
  const backup = deps.backupEngineService ?? createBackupEngineService({ store });
  const restore = deps.restoreEngineService ?? createRestoreEngineService({ store });
  const disasterRecovery = deps.disasterRecoveryService ?? createDisasterRecoveryService();
  const featureFlags = deps.featureFlagsService ?? createFeatureFlagsService({ store });
  const maintenanceMode = deps.maintenanceModeService ?? createMaintenanceModeService();
  const deploymentConfig = deps.deploymentConfigService ?? createDeploymentConfigService();
  const deploymentRecords = deps.deploymentRecordService ?? createDeploymentRecordService({ store });
  const docker = deps.dockerService ?? createDockerService();
  const cicd = deps.cicdService ?? createCicdService();
  const kubernetes = deps.kubernetesService ?? createKubernetesService();
  const scaling = deps.scalingService ?? createScalingService();
  const loadBalancer = deps.loadBalancerService ?? createLoadBalancerService();
  const pipeline = deps.pipelineService ?? createPipelineService();
  const websocket = deps.websocketService ?? createWebSocketInfrastructureService();
  const searchIndex = deps.searchIndexService ?? createSearchIndexService();
  const analyticsExport = deps.analyticsExportService ?? createAnalyticsExportService();
  const diagnostics = deps.diagnosticsService ?? createDiagnosticsService({ platformConfig: config, platformAdapter });
  const testing = deps.testingArchitectureService ?? createTestingArchitectureService();

  let initialized = false;

  return {
    config,
    registry,
    configService,
    secretsService,
    healthCheck,
    monitoring,
    logging,
    metrics,
    performance,
    errorTracking,
    audit,
    security,
    rateLimiting,
    apiGateway,
    caching,
    redis,
    workerManager,
    queueMonitoring,
    scheduler,
    notificationDispatcher,
    email,
    sms,
    pushNotification,
    fileStorage,
    cdn,
    backup,
    restore,
    disasterRecovery,
    featureFlags,
    maintenanceMode,
    deploymentConfig,
    deploymentRecords,
    docker,
    cicd,
    kubernetes,
    scaling,
    loadBalancer,
    pipeline,
    websocket,
    searchIndex,
    analyticsExport,
    diagnostics,
    testing,

    async initialize() {
      if (initialized) return success(undefined);

      registry.register(ProductionServiceId.CONFIG, configService);
      registry.register(ProductionServiceId.SECRETS, secretsService);
      registry.register(ProductionServiceId.HEALTH_CHECK, healthCheck);
      registry.register(ProductionServiceId.MONITORING, monitoring);
      registry.register(ProductionServiceId.LOGGING, logging);
      registry.register(ProductionServiceId.METRICS, metrics);
      registry.register(ProductionServiceId.PERFORMANCE, performance);
      registry.register(ProductionServiceId.ERROR_TRACKING, errorTracking);
      registry.register(ProductionServiceId.AUDIT, audit);
      registry.register(ProductionServiceId.SECURITY, security);
      registry.register(ProductionServiceId.RATE_LIMITING, rateLimiting);
      registry.register(ProductionServiceId.API_GATEWAY, apiGateway);
      registry.register(ProductionServiceId.CACHING, caching);
      registry.register(ProductionServiceId.REDIS, redis);
      registry.register(ProductionServiceId.WORKER_MANAGER, workerManager);
      registry.register(ProductionServiceId.QUEUE_MONITORING, queueMonitoring);
      registry.register(ProductionServiceId.SCHEDULER, scheduler);
      registry.register(ProductionServiceId.NOTIFICATION_DISPATCHER, notificationDispatcher);
      registry.register(ProductionServiceId.EMAIL, email);
      registry.register(ProductionServiceId.SMS, sms);
      registry.register(ProductionServiceId.PUSH_NOTIFICATION, pushNotification);
      registry.register(ProductionServiceId.FILE_STORAGE, fileStorage);
      registry.register(ProductionServiceId.CDN, cdn);
      registry.register(ProductionServiceId.BACKUP, backup);
      registry.register(ProductionServiceId.RESTORE, restore);
      registry.register(ProductionServiceId.DISASTER_RECOVERY, disasterRecovery);
      registry.register(ProductionServiceId.FEATURE_FLAGS, featureFlags);
      registry.register(ProductionServiceId.MAINTENANCE_MODE, maintenanceMode);
      registry.register(ProductionServiceId.DEPLOYMENT, deploymentConfig);
      registry.register(ProductionServiceId.DOCKER, docker);
      registry.register(ProductionServiceId.CICD, cicd);
      registry.register(ProductionServiceId.KUBERNETES, kubernetes);
      registry.register(ProductionServiceId.SCALING, scaling);
      registry.register(ProductionServiceId.LOAD_BALANCER, loadBalancer);
      registry.register(ProductionServiceId.WEBSOCKET, websocket);
      registry.register(ProductionServiceId.SEARCH_INDEX, searchIndex);
      registry.register(ProductionServiceId.ANALYTICS_EXPORT, analyticsExport);
      registry.register(ProductionServiceId.DIAGNOSTICS, diagnostics);

      for (const flag of createDefaultFeatureFlags()) {
        try {
          await store.featureFlags.save(flag);
        } catch {
          // Store unavailable — health checks still run with in-memory state
        }
      }
      for (const worker of createDefaultWorkers()) {
        try {
          await store.workers.save(worker);
        } catch {
          // Store unavailable — health checks still run with in-memory state
        }
      }

      try {
        await rateLimiting.createRule({
          name: "default-api",
          pathPattern: "^/api/.*",
          maxRequests: 100,
          windowSeconds: 60,
          enabled: true,
        });
      } catch {
        // Rate limit seed skipped when store is unavailable
      }

      initialized = true;
      return success(undefined);
    },

    async shutdown() {
      registry.clear();
      initialized = false;
      return success(undefined);
    },

    async getProductionReadiness() {
      const checks: { name: string; passed: boolean }[] = [];

      const configValidation = await configService.validate();
      checks.push({ name: "Environment configuration", passed: configValidation.success && configValidation.data.valid });

      const secretsValidation = await secretsService.validateAll();
      checks.push({ name: "Secrets management", passed: secretsValidation.success && secretsValidation.data.valid });

      const healthResult = await healthCheck.check();
      checks.push({ name: "Health check engine", passed: healthResult.success && healthResult.data.status !== "unhealthy" });

      const securityScan = await security.scan();
      checks.push({ name: "Security hardening", passed: securityScan.success && securityScan.data.failed === 0 });

      const drStatus = await disasterRecovery.getStatus();
      checks.push({ name: "Disaster recovery readiness", passed: drStatus.success && drStatus.data.failoverReady });

      const securityTests = await testing.security.getSummary();
      checks.push({ name: "Security testing checklist", passed: securityTests.success && securityTests.data.failed === 0 });

      const passed = checks.filter((c) => c.passed).length;
      const score = Math.round((passed / checks.length) * 100);

      return success({ score, checks });
    },
  };
}

export const productionPlatformService = createProductionPlatformService();
