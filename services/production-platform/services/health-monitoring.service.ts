/**
 * Enterprise Production Readiness Platform — health, monitoring, and diagnostics services.
 */

import type {
  DiagnosticReport,
  HealthReport,
  IHealthCheckService,
  IMonitoringService,
  ISystemDiagnosticsService,
} from "@/types/production-platform";
import { HealthProbeType } from "@/types/production-platform";
import type { ProductionPlatformConfig } from "@/types/production-platform";
import type { IProductionPlatformAdapter } from "@/types/production-platform";
import { prisma } from "@/lib/db/prisma";
import {
  generateEntityId,
  getStartTime,
  getUptimeSeconds,
  nowIso,
  success,
} from "../utils/production.utils";

export type HealthCheckDependencies = {
  platformConfig?: ProductionPlatformConfig;
  platformAdapter?: IProductionPlatformAdapter;
};

export function createHealthCheckService(deps: HealthCheckDependencies = {}): IHealthCheckService {
  const config = deps.platformConfig;
  const adapter = deps.platformAdapter;

  async function buildReport(probeType: HealthProbeType): Promise<HealthReport> {
    const components: HealthReport["components"] = [];

    const dbStart = Date.now();
    try {
      await prisma.$queryRaw`SELECT 1`;
      components.push({ name: "database", status: "healthy", latencyMs: Date.now() - dbStart });
    } catch {
      components.push({ name: "database", status: "unhealthy", latencyMs: Date.now() - dbStart });
    }

    if (adapter) {
      const platformResult = await adapter.checkPlatformHealth();
      if (platformResult.success) {
        components.push(...platformResult.data.components);
      }
    }

    const hasUnhealthy = components.some((c) => c.status === "unhealthy");
    const hasDegraded = components.some((c) => c.status === "degraded");

    return {
      status: hasUnhealthy ? "unhealthy" : hasDegraded ? "degraded" : "healthy",
      service: config?.serviceName ?? "exampilot-ai",
      version: config?.version ?? "0.1.0",
      environment: config?.environment ?? "development",
      timestamp: nowIso(),
      uptimeSeconds: getUptimeSeconds(),
      components,
      probeType,
    };
  }

  return {
    async check(probeType = HealthProbeType.READINESS) {
      return success(await buildReport(probeType));
    },

    async checkComponent(name: string) {
      const report = await buildReport(HealthProbeType.READINESS);
      const component = report.components.find((c) => c.name === name);
      if (!component) {
        return { success: false, error: { code: "NOT_FOUND", message: `Component not found: ${name}` } };
      }
      return success({ ...report, components: [component], status: component.status });
    },

    async getUptime() {
      return success({ seconds: getUptimeSeconds(), startedAt: getStartTime() });
    },
  };
}

export function createMonitoringService(): IMonitoringService {
  const alerts: { id: string; severity: string; message: string; acknowledged: boolean }[] = [];

  return {
    async getSystemOverview() {
      return success({
        uptime: getUptimeSeconds(),
        startedAt: getStartTime(),
        alertCount: alerts.filter((a) => !a.acknowledged).length,
        environment: process.env.NODE_ENV ?? "development",
      });
    },

    async getAlerts() {
      return success(alerts.filter((a) => !a.acknowledged).map(({ acknowledged: _, ...rest }) => rest));
    },

    async acknowledgeAlert(alertId: string) {
      const alert = alerts.find((a) => a.id === alertId);
      if (alert) alert.acknowledged = true;
      return success(undefined);
    },
  };
}

export function createDiagnosticsService(deps: HealthCheckDependencies = {}): ISystemDiagnosticsService {
  const healthCheck = createHealthCheckService(deps);
  const history: DiagnosticReport[] = [];

  return {
    async runDiagnostics() {
      const healthResult = await healthCheck.check();
      const checks = healthResult.success
        ? healthResult.data.components.map((c) => ({
            name: c.name,
            category: "infrastructure",
            status: c.status,
            message: c.message ?? `${c.name} is ${c.status}`,
            details: c.details,
          }))
        : [];

      const report: DiagnosticReport = {
        id: generateEntityId(),
        timestamp: nowIso(),
        environment: (process.env.NODE_ENV ?? "development") as DiagnosticReport["environment"],
        version: "0.1.0",
        checks,
        overallStatus: checks.some((c) => c.status === "unhealthy")
          ? "unhealthy"
          : checks.some((c) => c.status === "degraded")
            ? "degraded"
            : "healthy",
      };
      history.unshift(report);
      return success(report);
    },

    async getCheck(name: string) {
      const result = await this.runDiagnostics();
      if (!result.success) return result;
      const check = result.data.checks.find((c) => c.name === name);
      if (!check) return { success: false, error: { code: "NOT_FOUND", message: `Check not found: ${name}` } };
      return success(check);
    },

    async getHistory(limit = 10) {
      return success(history.slice(0, limit));
    },
  };
}

export const healthCheckService = createHealthCheckService();
export const monitoringService = createMonitoringService();
export const diagnosticsService = createDiagnosticsService();
