/**
 * AI Processing Engine — Prisma-backed processing history store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import type {
  IAiProcessingStore,
  ProcessingHistoryEntry,
  ProcessingHistoryQuery,
  ProcessingVersionRecord,
} from "@/types/ai-processing-engine";
import { createNotFoundError } from "@/services/ai-processing-engine/utils/ai-processing.utils";

import { createPrismaEntityCollection } from "../base/entity-collection";

type ProcessingVersionEntity = ProcessingVersionRecord & { id: string };

const history = createPrismaEntityCollection<ProcessingHistoryEntry>(
  PlatformModule.AI_PROCESSING,
  "processing_history",
  (entry) => ({
    ownerId: entry.resourceId,
    parentId: entry.uploadId,
    status: entry.status,
  })
);

const versions = createPrismaEntityCollection<ProcessingVersionEntity>(
  PlatformModule.AI_PROCESSING,
  "processing_version",
  (record) => ({
    parentId: record.resourceId,
    lookupKey: `${record.resourceId}:${record.version}`,
  })
);

function versionEntityId(resourceId: string, version: number): string {
  return `${resourceId}:${version}`;
}

export const prismaAiProcessingStore: IAiProcessingStore = {
  async saveHistory(entry) {
    await history.save(entry);
    return { success: true, data: undefined };
  },

  async findHistoryById(id) {
    return { success: true, data: await history.findById(id) };
  },

  async listHistory(query: ProcessingHistoryQuery) {
    const entries = await history.filter((entry) => {
      if (query.resourceId && entry.resourceId !== query.resourceId) return false;
      if (query.uploadId && entry.uploadId !== query.uploadId) return false;
      if (query.status && entry.status !== query.status) return false;
      return true;
    });

    entries.sort(
      (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );

    const limit = query.limit ?? 50;
    const result = {
      entries: entries.slice(0, limit),
      nextCursor: entries.length > limit ? String(limit) : undefined,
    };

    return { success: true, data: result };
  },

  async saveVersion(record) {
    const entity: ProcessingVersionEntity = {
      ...record,
      id: versionEntityId(record.resourceId, record.version),
    };
    await versions.save(entity);
    return { success: true, data: undefined };
  },

  async findLatestVersion(resourceId) {
    const all = await versions.filter((record) => record.resourceId === resourceId);
    if (all.length === 0) {
      return { success: true, data: null };
    }
    const latest = all.reduce((a, b) => (a.version > b.version ? a : b));
    const { id: _id, ...record } = latest;
    return { success: true, data: record };
  },

  async findVersion(resourceId, version) {
    const entity = await versions.findById(versionEntityId(resourceId, version));
    if (!entity) {
      return { success: false, error: createNotFoundError(`Version ${version} not found`) };
    }
    const { id: _id, ...record } = entity;
    return { success: true, data: record };
  },
};
