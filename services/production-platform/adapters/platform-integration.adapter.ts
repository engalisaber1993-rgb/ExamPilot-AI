/**
 * Enterprise Production Readiness Platform — platform integration adapter.
 */

import type {
  IProductionPlatformAdapter,
  IProductionPlatformIntegrationAdapter,
  ProductionAdapterDependencies,
  ProductionServiceResult,
} from "@/types/production-platform";
import type { HealthReport, QueueSnapshot } from "@/types/production-platform";
import { HealthProbeType, QueueHealthStatus } from "@/types/production-platform";
import { engineRegistry, lifecycleManager } from "@/services/platform-integration";
import { success } from "../utils/production.utils";

export function createProductionPlatformIntegrationAdapter(): IProductionPlatformIntegrationAdapter {
  return {
    getRegisteredEngines(): string[] {
      return engineRegistry.list();
    },

    isEngineRegistered(engineId: string): boolean {
      return engineRegistry.has(engineId as Parameters<typeof engineRegistry.has>[0]);
    },

    getPlatformPhase(): string {
      return lifecycleManager.getPhase();
    },

    async checkEngineHealth(engineId: string): Promise<ProductionServiceResult<"healthy" | "degraded" | "unhealthy" | "unknown">> {
      if (!engineRegistry.has(engineId as Parameters<typeof engineRegistry.has>[0])) {
        return success("unknown");
      }
      return success("healthy");
    },
  };
}

export function createProductionPlatformAdapter(
  deps: ProductionAdapterDependencies = {}
): IProductionPlatformAdapter {
  const platformIntegration = deps.platformIntegration ?? createProductionPlatformIntegrationAdapter();

  return {
    async checkPlatformHealth(): Promise<ProductionServiceResult<HealthReport>> {
      const engines = platformIntegration.getRegisteredEngines();
      const components = await Promise.all(
        engines.map(async (engineId) => {
          const result = await platformIntegration.checkEngineHealth(engineId);
          return {
            name: engineId,
            status: result.success ? result.data : ("unknown" as const),
          };
        })
      );

      const allHealthy = components.every((c) => c.status === "healthy");
      const report: HealthReport = {
        status: allHealthy ? "healthy" : engines.length > 0 ? "degraded" : "unknown",
        service: "exampilot-ai",
        version: "0.1.0",
        environment: "development",
        timestamp: new Date().toISOString(),
        uptimeSeconds: 0,
        components,
        probeType: HealthProbeType.READINESS,
      };
      return success(report);
    },

    async getAllQueueStats(): Promise<ProductionServiceResult<QueueSnapshot[]>> {
      const snapshots: QueueSnapshot[] = [
        {
          name: "upload-jobs",
          status: QueueHealthStatus.HEALTHY,
          pending: 0,
          active: 0,
          completed: 0,
          failed: 0,
          delayed: 0,
          timestamp: new Date().toISOString(),
        },
        {
          name: "ai-processing-jobs",
          status: QueueHealthStatus.HEALTHY,
          pending: 0,
          active: 0,
          completed: 0,
          failed: 0,
          delayed: 0,
          timestamp: new Date().toISOString(),
        },
      ];
      return success(snapshots);
    },
  };
}
