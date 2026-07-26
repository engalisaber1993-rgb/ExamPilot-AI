/**
 * Enterprise Production Readiness Platform — adapter integration interfaces.
 */

import type { ServiceHealthStatus } from "./common";
import type { ProductionServiceResult } from "./result";
import type { HealthReport, QueueSnapshot } from "./models";

/** Adapter to platform-integration layer — read-only integration. */
export interface IProductionPlatformIntegrationAdapter {
  getRegisteredEngines(): string[];
  isEngineRegistered(engineId: string): boolean;
  getPlatformPhase(): string;
  checkEngineHealth(engineId: string): Promise<ProductionServiceResult<ServiceHealthStatus>>;
}

/** Adapter to upload-center queue monitoring. */
export interface IProductionUploadCenterAdapter {
  getQueueStats(): Promise<ProductionServiceResult<QueueSnapshot[]>>;
}

/** Adapter to AI processing engine queue. */
export interface IProductionAiProcessingAdapter {
  getQueueStats(): Promise<ProductionServiceResult<QueueSnapshot[]>>;
}

/** Adapter to auth service for security checks. */
export interface IProductionAuthAdapter {
  validateSession(token: string): Promise<ProductionServiceResult<{ userId: string }>>;
}

/** Adapter to admin platform for audit integration. */
export interface IProductionAdminAdapter {
  getSystemHealth(): Promise<ProductionServiceResult<HealthReport>>;
}

export type ProductionAdapterDependencies = {
  platformIntegration?: IProductionPlatformIntegrationAdapter;
  uploadCenter?: IProductionUploadCenterAdapter;
  aiProcessing?: IProductionAiProcessingAdapter;
  auth?: IProductionAuthAdapter;
  admin?: IProductionAdminAdapter;
};

export interface IProductionPlatformAdapter {
  checkPlatformHealth(): Promise<ProductionServiceResult<HealthReport>>;
  getAllQueueStats(): Promise<ProductionServiceResult<QueueSnapshot[]>>;
}
