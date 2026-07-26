/**
 * Enterprise Production Readiness Platform — entity factories.
 */

import type {
  BackupJob,
  FeatureFlag,
  WorkerDefinition,
} from "@/types/production-platform";
import {
  BackupStatus,
  FeatureFlagStrategy,
  WorkerStatus,
} from "@/types/production-platform";
import type {
  BackupFactoryInput,
  FeatureFlagFactoryInput,
  WorkerFactoryInput,
} from "@/types/production-platform";
import { generateEntityId, nowIso } from "../utils/production.utils";

export function createFeatureFlag(input: FeatureFlagFactoryInput): FeatureFlag {
  return { id: generateEntityId(), ...input };
}

export function createBackupJob(input: BackupFactoryInput): BackupJob {
  const now = nowIso();
  return {
    id: generateEntityId(),
    name: input.name,
    type: input.type,
    status: BackupStatus.PENDING,
    createdAt: now,
    updatedAt: now,
  };
}

export function createWorkerDefinition(input: WorkerFactoryInput): WorkerDefinition {
  return {
    id: generateEntityId(),
    ...input,
    processedCount: 0,
    failedCount: 0,
  };
}

export function createDefaultFeatureFlags(): FeatureFlag[] {
  return [
    createFeatureFlag({
      key: "beta_features",
      name: "Beta Features",
      description: "Enable beta feature set for production readiness testing",
      enabled: false,
      strategy: FeatureFlagStrategy.ENVIRONMENT,
      environments: ["staging"],
    }),
    createFeatureFlag({
      key: "maintenance_bypass",
      name: "Maintenance Bypass",
      description: "Allow admin users to bypass maintenance mode",
      enabled: true,
      strategy: FeatureFlagStrategy.BOOLEAN,
    }),
  ];
}

export function createDefaultWorkers(): WorkerDefinition[] {
  return [
    createWorkerDefinition({
      name: "upload-worker",
      queueName: "upload-jobs",
      status: WorkerStatus.IDLE,
      concurrency: 2,
    }),
    createWorkerDefinition({
      name: "ai-processing-worker",
      queueName: "ai-processing-jobs",
      status: WorkerStatus.IDLE,
      concurrency: 1,
    }),
  ];
}
