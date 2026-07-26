/**
 * Enterprise Production Readiness Platform — query types.
 */

import type { BaseListQuery, EnvironmentName, LogLevel } from "./common";
import type { BackupStatus, DeploymentStatus, TestSuiteType } from "./enums";

export type LogQuery = BaseListQuery & {
  level?: LogLevel;
  service?: string;
  traceId?: string;
  from?: string;
  to?: string;
};

export type MetricQuery = BaseListQuery & {
  name?: string;
  from?: string;
  to?: string;
  labels?: Record<string, string>;
};

export type ErrorQuery = BaseListQuery & {
  service?: string;
  resolved?: boolean;
  from?: string;
  to?: string;
};

export type AuditQuery = BaseListQuery & {
  action?: string;
  actorId?: string;
  resourceType?: string;
  outcome?: "success" | "failure" | "denied";
  from?: string;
  to?: string;
};

export type BackupQuery = BaseListQuery & {
  status?: BackupStatus;
  type?: "full" | "incremental" | "differential";
};

export type DeploymentQuery = BaseListQuery & {
  environment?: EnvironmentName;
  status?: DeploymentStatus;
};

export type TestRunQuery = BaseListQuery & {
  suiteType?: TestSuiteType;
  from?: string;
  to?: string;
};

export type FeatureFlagQuery = BaseListQuery & {
  enabled?: boolean;
  key?: string;
};

export type WorkerQuery = BaseListQuery & {
  queueName?: string;
  status?: string;
};

export type QueueQuery = BaseListQuery & {
  name?: string;
  status?: string;
};
