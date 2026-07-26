/**
 * Enterprise Production Readiness Platform — in-memory store.
 */

import type {
  AuditLogEntry,
  BackupJob,
  DeploymentRecord,
  ErrorRecord,
  FeatureFlag,
  LogEntry,
  MetricDataPoint,
  RateLimitRule,
  RestoreJob,
  ScheduledJob,
  WorkerDefinition,
} from "@/types/production-platform";
import type {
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
} from "@/types/production-platform";

function createLogStore(): ILogStore {
  const entries: LogEntry[] = [];
  return {
    async append(entry) { entries.unshift(entry); },
    async findById(id) { return entries.find((e) => e.id === id) ?? null; },
    async list(limit = 100) { return entries.slice(0, limit); },
  };
}

function createMetricStore(): IMetricStore {
  const points: MetricDataPoint[] = [];
  return {
    async record(point) { points.unshift(point); },
    async list(name, limit = 100) {
      const filtered = name ? points.filter((p) => p.name === name) : points;
      return filtered.slice(0, limit);
    },
  };
}

function createErrorStore(): IErrorStore {
  const records: ErrorRecord[] = [];
  return {
    async save(record) {
      const existing = records.find((r) => r.fingerprint === record.fingerprint);
      if (existing) {
        existing.count += 1;
        existing.lastSeenAt = record.lastSeenAt;
      } else {
        records.unshift(record);
      }
    },
    async findById(id) { return records.find((r) => r.id === id) ?? null; },
    async list(limit = 100) { return records.slice(0, limit); },
  };
}

function createAuditStore(): IAuditStore {
  const entries: AuditLogEntry[] = [];
  return {
    async append(entry) { entries.unshift(entry); },
    async list(limit = 100) { return entries.slice(0, limit); },
  };
}

function createBackupStore(): IBackupStore {
  const jobs: BackupJob[] = [];
  return {
    async save(job) {
      const idx = jobs.findIndex((j) => j.id === job.id);
      if (idx >= 0) jobs[idx] = job;
      else jobs.unshift(job);
    },
    async findById(id) { return jobs.find((j) => j.id === id) ?? null; },
    async list(limit = 50) { return jobs.slice(0, limit); },
  };
}

function createRestoreStore(): IRestoreStore {
  const jobs: RestoreJob[] = [];
  return {
    async save(job) {
      const idx = jobs.findIndex((j) => j.id === job.id);
      if (idx >= 0) jobs[idx] = job;
      else jobs.unshift(job);
    },
    async findById(id) { return jobs.find((j) => j.id === id) ?? null; },
    async list(limit = 50) { return jobs.slice(0, limit); },
  };
}

function createDeploymentStore(): IDeploymentStore {
  const records: DeploymentRecord[] = [];
  return {
    async save(record) {
      const idx = records.findIndex((r) => r.id === record.id);
      if (idx >= 0) records[idx] = record;
      else records.unshift(record);
    },
    async findById(id) { return records.find((r) => r.id === id) ?? null; },
    async list(limit = 50) { return records.slice(0, limit); },
  };
}

function createFeatureFlagStore(): IFeatureFlagStore {
  const flags: FeatureFlag[] = [];
  return {
    async save(flag) {
      const idx = flags.findIndex((f) => f.id === flag.id);
      if (idx >= 0) flags[idx] = flag;
      else flags.push(flag);
    },
    async findByKey(key) { return flags.find((f) => f.key === key) ?? null; },
    async list() { return [...flags]; },
    async delete(id) {
      const idx = flags.findIndex((f) => f.id === id);
      if (idx >= 0) { flags.splice(idx, 1); return true; }
      return false;
    },
  };
}

function createRateLimitStore(): IRateLimitStore {
  const rules: RateLimitRule[] = [];
  return {
    async save(rule) {
      const idx = rules.findIndex((r) => r.id === rule.id);
      if (idx >= 0) rules[idx] = rule;
      else rules.push(rule);
    },
    async findById(id) { return rules.find((r) => r.id === id) ?? null; },
    async list() { return [...rules]; },
  };
}

function createWorkerStore(): IWorkerStore {
  const workers: WorkerDefinition[] = [];
  return {
    async save(worker) {
      const idx = workers.findIndex((w) => w.id === worker.id);
      if (idx >= 0) workers[idx] = worker;
      else workers.push(worker);
    },
    async findById(id) { return workers.find((w) => w.id === id) ?? null; },
    async list() { return [...workers]; },
  };
}

function createScheduledJobStore(): IScheduledJobStore {
  const jobs: ScheduledJob[] = [];
  return {
    async save(job) {
      const idx = jobs.findIndex((j) => j.id === job.id);
      if (idx >= 0) jobs[idx] = job;
      else jobs.push(job);
    },
    async findById(id) { return jobs.find((j) => j.id === id) ?? null; },
    async list() { return [...jobs]; },
  };
}

export function createInMemoryProductionStore(): IProductionStore {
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

export const inMemoryProductionStore = createInMemoryProductionStore();
