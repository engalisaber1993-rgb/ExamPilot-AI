/**
 * Enterprise Production Readiness Platform — Prisma-backed store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import type {
  AuditLogEntry,
  BackupJob,
  DeploymentRecord,
  EntityId,
  ErrorRecord,
  FeatureFlag,
  IAuditStore,
  IBackupStore,
  IDeploymentStore,
  IErrorStore,
  IFeatureFlagStore,
  ILogStore,
  IMetricStore,
  IProductionStore,
  IRateLimitStore,
  IRestoreStore,
  IScheduledJobStore,
  IWorkerStore,
  LogEntry,
  MetricDataPoint,
  RateLimitRule,
  RestoreJob,
  ScheduledJob,
  WorkerDefinition,
} from "@/types/production-platform";

import { createPrismaEntityCollection, findEntityByLookupKey } from "../base/entity-collection";

type MetricDataPointEntity = MetricDataPoint & { id: string };

const logs = createPrismaEntityCollection<LogEntry>(
  PlatformModule.PRODUCTION,
  "log_entry",
  (entry) => ({
    status: entry.level,
  })
);

const metrics = createPrismaEntityCollection<MetricDataPointEntity>(
  PlatformModule.PRODUCTION,
  "metric_point",
  (point) => ({
    lookupKey: point.name,
    status: point.type,
  })
);

const errors = createPrismaEntityCollection<ErrorRecord>(
  PlatformModule.PRODUCTION,
  "error_record",
  (record) => ({
    lookupKey: record.fingerprint,
    status: record.resolved ? "resolved" : "open",
  })
);

const audit = createPrismaEntityCollection<AuditLogEntry>(
  PlatformModule.PRODUCTION,
  "audit_log",
  (entry) => ({
    ownerId: entry.actorId,
    status: entry.outcome,
  })
);

const backups = createPrismaEntityCollection<BackupJob>(
  PlatformModule.PRODUCTION,
  "backup_job",
  (job) => ({
    status: job.status,
  })
);

const restores = createPrismaEntityCollection<RestoreJob>(
  PlatformModule.PRODUCTION,
  "restore_job",
  (job) => ({
    parentId: job.backupId,
    status: job.status,
  })
);

const deployments = createPrismaEntityCollection<DeploymentRecord>(
  PlatformModule.PRODUCTION,
  "deployment",
  (record) => ({
    status: record.status,
  })
);

const featureFlags = createPrismaEntityCollection<FeatureFlag>(
  PlatformModule.PRODUCTION,
  "feature_flag",
  (flag) => ({
    lookupKey: flag.key,
    status: flag.enabled ? "enabled" : "disabled",
  })
);

const rateLimits = createPrismaEntityCollection<RateLimitRule>(
  PlatformModule.PRODUCTION,
  "rate_limit_rule",
  (rule) => ({
    status: rule.enabled ? "enabled" : "disabled",
  })
);

const workers = createPrismaEntityCollection<WorkerDefinition>(
  PlatformModule.PRODUCTION,
  "worker",
  (worker) => ({
    status: worker.status,
  })
);

const scheduledJobs = createPrismaEntityCollection<ScheduledJob>(
  PlatformModule.PRODUCTION,
  "scheduled_job",
  (job) => ({
    status: job.enabled ? "enabled" : "disabled",
  })
);

function createLogStore(): ILogStore {
  return {
    async append(entry) {
      await logs.save(entry);
    },
    async findById(id) {
      return logs.findById(id);
    },
    async list(limit = 100) {
      const items = await logs.listAll();
      return items.slice(0, limit);
    },
  };
}

function createMetricStore(): IMetricStore {
  return {
    async record(point) {
      const entity: MetricDataPointEntity = {
        ...point,
        id: `${point.name}:${point.timestamp}:${Math.random().toString(36).slice(2, 9)}`,
      };
      await metrics.save(entity);
    },
    async list(name, limit = 100) {
      const items = await metrics.filter((point) => !name || point.name === name);
      return items
        .slice(0, limit)
        .map(({ id: _id, ...point }) => point);
    },
  };
}

function createErrorStore(): IErrorStore {
  return {
    async save(record) {
      if (record.fingerprint) {
        const existing = await errors.findOne((item) => item.fingerprint === record.fingerprint);
        if (existing) {
          await errors.save({
            ...existing,
            count: existing.count + 1,
            lastSeenAt: record.lastSeenAt,
          });
          return;
        }
      }
      await errors.save(record);
    },
    async findById(id) {
      return errors.findById(id);
    },
    async list(limit = 100) {
      const items = await errors.listAll();
      return items.slice(0, limit);
    },
  };
}

function createAuditStore(): IAuditStore {
  return {
    async append(entry) {
      await audit.save(entry);
    },
    async list(limit = 100) {
      const items = await audit.listAll();
      return items.slice(0, limit);
    },
  };
}

function createBackupStore(): IBackupStore {
  return {
    async save(job) {
      await backups.save(job);
    },
    async findById(id) {
      return backups.findById(id);
    },
    async list(limit = 50) {
      const items = await backups.listAll();
      return items.slice(0, limit);
    },
  };
}

function createRestoreStore(): IRestoreStore {
  return {
    async save(job) {
      await restores.save(job);
    },
    async findById(id) {
      return restores.findById(id);
    },
    async list(limit = 50) {
      const items = await restores.listAll();
      return items.slice(0, limit);
    },
  };
}

function createDeploymentStore(): IDeploymentStore {
  return {
    async save(record) {
      await deployments.save(record);
    },
    async findById(id) {
      return deployments.findById(id);
    },
    async list(limit = 50) {
      const items = await deployments.listAll();
      return items.slice(0, limit);
    },
  };
}

function createFeatureFlagStore(): IFeatureFlagStore {
  return {
    async save(flag) {
      await featureFlags.save(flag);
    },
    async findByKey(key) {
      return findEntityByLookupKey<FeatureFlag>(
        PlatformModule.PRODUCTION,
        "feature_flag",
        key
      );
    },
    async list() {
      return featureFlags.listAll();
    },
    async delete(id: EntityId) {
      return featureFlags.delete(id);
    },
  };
}

function createRateLimitStore(): IRateLimitStore {
  return {
    async save(rule) {
      await rateLimits.save(rule);
    },
    async findById(id) {
      return rateLimits.findById(id);
    },
    async list() {
      return rateLimits.listAll();
    },
  };
}

function createWorkerStore(): IWorkerStore {
  return {
    async save(worker) {
      await workers.save(worker);
    },
    async findById(id) {
      return workers.findById(id);
    },
    async list() {
      return workers.listAll();
    },
  };
}

function createScheduledJobStore(): IScheduledJobStore {
  return {
    async save(job) {
      await scheduledJobs.save(job);
    },
    async findById(id) {
      return scheduledJobs.findById(id);
    },
    async list() {
      return scheduledJobs.listAll();
    },
  };
}

export function createPrismaProductionStore(): IProductionStore {
  return {
    logs: createLogStore(),
    metrics: createMetricStore(),
    errors: createErrorStore(),
    audit: createAuditStore(),
    backups: createBackupStore(),
    restores: createRestoreStore(),
    deployments: createDeploymentStore(),
    featureFlags: createFeatureFlagStore(),
    rateLimits: createRateLimitStore(),
    workers: createWorkerStore(),
    scheduledJobs: createScheduledJobStore(),
  };
}

export const prismaProductionStore = createPrismaProductionStore();
