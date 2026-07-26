/**
 * Enterprise Production Readiness Platform — error tracking and audit services.
 */

import type {
  AuditLogEntry,
  ErrorRecord,
  IAuditMonitoringService,
  IErrorTrackingService,
} from "@/types/production-platform";
import type { IProductionStore } from "@/types/production-platform";
import {
  generateEntityId,
  nowIso,
  paginate,
  success,
} from "../utils/production.utils";
import { prismaProductionStore } from "@/lib/repositories/default-stores";

export type ErrorAuditDependencies = {
  store?: IProductionStore;
};

export function createErrorTrackingService(deps: ErrorAuditDependencies = {}): IErrorTrackingService {
  const store = deps.store ?? prismaProductionStore;

  return {
    async capture(error) {
      const now = nowIso();
      const record: ErrorRecord = {
        id: generateEntityId(),
        ...error,
        count: 1,
        firstSeenAt: now,
        lastSeenAt: now,
        resolved: false,
      };
      await store.errors.save(record);
      return success(record);
    },

    async query(query) {
      const all = await store.errors.list(1000);
      let filtered = all;
      if (query.resolved !== undefined) filtered = filtered.filter((e) => e.resolved === query.resolved);
      if (query.service) filtered = filtered.filter((e) => e.service === query.service);
      return success(paginate(filtered, query));
    },

    async resolve(id) {
      const record = await store.errors.findById(id);
      if (!record) return { success: false, error: { code: "NOT_FOUND", message: `Error not found: ${id}` } };
      record.resolved = true;
      await store.errors.save(record);
      return success(record);
    },

    async getUnresolvedCount() {
      const all = await store.errors.list(1000);
      return success(all.filter((e) => !e.resolved).length);
    },
  };
}

export function createAuditMonitoringService(deps: ErrorAuditDependencies = {}): IAuditMonitoringService {
  const store = deps.store ?? prismaProductionStore;

  return {
    async log(entry) {
      const now = nowIso();
      const auditEntry: AuditLogEntry = {
        id: generateEntityId(),
        ...entry,
        createdAt: now,
        updatedAt: now,
      };
      await store.audit.append(auditEntry);
      return success(auditEntry);
    },

    async query(query) {
      const all = await store.audit.list(1000);
      let filtered = all;
      if (query.action) filtered = filtered.filter((a) => a.action === query.action);
      if (query.actorId) filtered = filtered.filter((a) => a.actorId === query.actorId);
      if (query.outcome) filtered = filtered.filter((a) => a.outcome === query.outcome);
      return success(paginate(filtered, query));
    },

    async export(query) {
      const result = await this.query(query);
      if (!result.success) return result;
      return success({ format: "json", rowCount: result.data.total });
    },
  };
}

export const errorTrackingService = createErrorTrackingService();
export const auditMonitoringService = createAuditMonitoringService();
