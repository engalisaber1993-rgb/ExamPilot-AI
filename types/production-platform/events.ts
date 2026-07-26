/**
 * Enterprise Production Readiness Platform — event types.
 */

import type { EntityId, IsoTimestamp } from "./common";
import type { ProductionEventType } from "./enums";

export type ProductionEventBase = {
  id: EntityId;
  type: ProductionEventType;
  timestamp: IsoTimestamp;
  source: string;
  metadata?: Record<string, unknown>;
};

export type HealthCheckCompletedEvent = ProductionEventBase & {
  type: ProductionEventType.HEALTH_CHECK_COMPLETED;
  payload: { status: string; componentCount: number };
};

export type MetricRecordedEvent = ProductionEventBase & {
  type: ProductionEventType.METRIC_RECORDED;
  payload: { name: string; value: number };
};

export type ErrorCapturedEvent = ProductionEventBase & {
  type: ProductionEventType.ERROR_CAPTURED;
  payload: { errorId: EntityId; errorType: string };
};

export type AuditLoggedEvent = ProductionEventBase & {
  type: ProductionEventType.AUDIT_LOGGED;
  payload: { action: string; actorId?: string };
};

export type BackupCompletedEvent = ProductionEventBase & {
  type: ProductionEventType.BACKUP_COMPLETED;
  payload: { backupId: EntityId; sizeBytes?: number };
};

export type MaintenanceEnabledEvent = ProductionEventBase & {
  type: ProductionEventType.MAINTENANCE_ENABLED;
  payload: { message?: string };
};

export type FeatureFlagChangedEvent = ProductionEventBase & {
  type: ProductionEventType.FEATURE_FLAG_CHANGED;
  payload: { key: string; enabled: boolean };
};

export type ProductionEvent =
  | HealthCheckCompletedEvent
  | MetricRecordedEvent
  | ErrorCapturedEvent
  | AuditLoggedEvent
  | BackupCompletedEvent
  | MaintenanceEnabledEvent
  | FeatureFlagChangedEvent
  | ProductionEventBase;

export type ProductionEventHandler = (event: ProductionEvent) => void | Promise<void>;

export interface IProductionEventBus {
  publish(event: ProductionEvent): Promise<void>;
  subscribe(type: ProductionEventType, handler: ProductionEventHandler): () => void;
  unsubscribe(type: ProductionEventType, handler: ProductionEventHandler): void;
}
