/**
 * Enterprise Production Readiness Platform — store interfaces.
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
} from "./models";
import type { EntityId } from "./common";

export interface IProductionStore {
  readonly logs: ILogStore;
  readonly metrics: IMetricStore;
  readonly errors: IErrorStore;
  readonly audit: IAuditStore;
  readonly backups: IBackupStore;
  readonly restores: IRestoreStore;
  readonly deployments: IDeploymentStore;
  readonly featureFlags: IFeatureFlagStore;
  readonly rateLimits: IRateLimitStore;
  readonly workers: IWorkerStore;
  readonly scheduledJobs: IScheduledJobStore;
}

export interface ILogStore {
  append(entry: LogEntry): Promise<void>;
  findById(id: EntityId): Promise<LogEntry | null>;
  list(limit?: number): Promise<LogEntry[]>;
}

export interface IMetricStore {
  record(point: MetricDataPoint): Promise<void>;
  list(name?: string, limit?: number): Promise<MetricDataPoint[]>;
}

export interface IErrorStore {
  save(record: ErrorRecord): Promise<void>;
  findById(id: EntityId): Promise<ErrorRecord | null>;
  list(limit?: number): Promise<ErrorRecord[]>;
}

export interface IAuditStore {
  append(entry: AuditLogEntry): Promise<void>;
  list(limit?: number): Promise<AuditLogEntry[]>;
}

export interface IBackupStore {
  save(job: BackupJob): Promise<void>;
  findById(id: EntityId): Promise<BackupJob | null>;
  list(limit?: number): Promise<BackupJob[]>;
}

export interface IRestoreStore {
  save(job: RestoreJob): Promise<void>;
  findById(id: EntityId): Promise<RestoreJob | null>;
  list(limit?: number): Promise<RestoreJob[]>;
}

export interface IDeploymentStore {
  save(record: DeploymentRecord): Promise<void>;
  findById(id: EntityId): Promise<DeploymentRecord | null>;
  list(limit?: number): Promise<DeploymentRecord[]>;
}

export interface IFeatureFlagStore {
  save(flag: FeatureFlag): Promise<void>;
  findByKey(key: string): Promise<FeatureFlag | null>;
  list(): Promise<FeatureFlag[]>;
  delete(id: EntityId): Promise<boolean>;
}

export interface IRateLimitStore {
  save(rule: RateLimitRule): Promise<void>;
  findById(id: EntityId): Promise<RateLimitRule | null>;
  list(): Promise<RateLimitRule[]>;
}

export interface IWorkerStore {
  save(worker: WorkerDefinition): Promise<void>;
  findById(id: EntityId): Promise<WorkerDefinition | null>;
  list(): Promise<WorkerDefinition[]>;
}

export interface IScheduledJobStore {
  save(job: ScheduledJob): Promise<void>;
  findById(id: EntityId): Promise<ScheduledJob | null>;
  list(): Promise<ScheduledJob[]>;
}
