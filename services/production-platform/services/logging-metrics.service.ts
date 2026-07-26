/**
 * Enterprise Production Readiness Platform — logging, metrics, and performance services.
 */

import type {
  ILoggingService,
  IMetricsService,
  IPerformanceMonitorService,
  LogEntry,
  MetricDataPoint,
  PerformanceSnapshot,
} from "@/types/production-platform";
import type { IProductionStore } from "@/types/production-platform";
import {
  generateEntityId,
  nowIso,
  paginate,
  success,
} from "../utils/production.utils";
import { prismaProductionStore } from "@/lib/repositories/default-stores";

export type LoggingMetricsDependencies = {
  store?: IProductionStore;
};

export function createLoggingService(deps: LoggingMetricsDependencies = {}): ILoggingService {
  const store = deps.store ?? prismaProductionStore;

  return {
    async log(entry) {
      const logEntry: LogEntry = { id: generateEntityId(), ...entry, timestamp: nowIso() };
      await store.logs.append(logEntry);
      return success(logEntry);
    },

    async query(query) {
      const all = await store.logs.list(1000);
      let filtered = all;
      if (query.level) filtered = filtered.filter((l) => l.level === query.level);
      if (query.service) filtered = filtered.filter((l) => l.service === query.service);
      return success(paginate(filtered, query));
    },

    async getLevels() {
      return success(["debug", "info", "warn", "error", "fatal"]);
    },
  };
}

export function createMetricsService(deps: LoggingMetricsDependencies = {}): IMetricsService {
  const store = deps.store ?? prismaProductionStore;

  return {
    async record(point) {
      const dataPoint: MetricDataPoint = { ...point, timestamp: nowIso() };
      await store.metrics.record(dataPoint);
      return success(dataPoint);
    },

    async query(query) {
      const all = await store.metrics.list(query.name, 1000);
      return success(paginate(all, query));
    },

    async getSummary() {
      const all = await store.metrics.list(undefined, 1000);
      const summary: Record<string, number> = {};
      for (const point of all) {
        summary[point.name] = (summary[point.name] ?? 0) + point.value;
      }
      return success(summary);
    },
  };
}

export function createPerformanceMonitorService(): IPerformanceMonitorService {
  const snapshots: PerformanceSnapshot[] = [];

  return {
    async record(snapshot) {
      const entry: PerformanceSnapshot = { id: generateEntityId(), ...snapshot, timestamp: nowIso() };
      snapshots.unshift(entry);
      return success(entry);
    },

    async getSnapshots(limit = 100) {
      return success(snapshots.slice(0, limit));
    },

    async getP95(operation) {
      const filtered = operation
        ? snapshots.filter((s) => s.operation === operation)
        : snapshots;
      if (filtered.length === 0) return success({ p95Ms: 0, sampleCount: 0 });
      const sorted = filtered.map((s) => s.durationMs).sort((a, b) => a - b);
      const idx = Math.ceil(sorted.length * 0.95) - 1;
      return success({ p95Ms: sorted[Math.max(0, idx)], sampleCount: filtered.length });
    },
  };
}

export const loggingService = createLoggingService();
export const metricsService = createMetricsService();
export const performanceMonitorService = createPerformanceMonitorService();
