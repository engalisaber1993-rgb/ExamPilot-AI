/**
 * AI Processing Engine — in-memory processing history store.
 */

import type {
  IAiProcessingStore,
  ProcessingHistoryEntry,
  ProcessingHistoryQuery,
  ProcessingHistoryResult,
  ProcessingVersionRecord,
} from "@/types/ai-processing-engine";
import { createNotFoundError } from "../utils/ai-processing.utils";

const historyStore = new Map<string, ProcessingHistoryEntry>();
const versionStore = new Map<string, ProcessingVersionRecord[]>();

export const inMemoryAiProcessingStore: IAiProcessingStore = {
  async saveHistory(entry) {
    historyStore.set(entry.id, entry);
    return { success: true, data: undefined };
  },

  async findHistoryById(id) {
    return { success: true, data: historyStore.get(id) ?? null };
  },

  async listHistory(query) {
    let entries = Array.from(historyStore.values());

    if (query.resourceId) {
      entries = entries.filter((e) => e.resourceId === query.resourceId);
    }
    if (query.uploadId) {
      entries = entries.filter((e) => e.uploadId === query.uploadId);
    }
    if (query.status) {
      entries = entries.filter((e) => e.status === query.status);
    }

    entries.sort(
      (a, b) => new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
    );

    const limit = query.limit ?? 50;
    const result: ProcessingHistoryResult = {
      entries: entries.slice(0, limit),
      nextCursor: entries.length > limit ? String(limit) : undefined,
    };

    return { success: true, data: result };
  },

  async saveVersion(record) {
    const versions = versionStore.get(record.resourceId) ?? [];
    const existing = versions.findIndex((v) => v.version === record.version);
    if (existing >= 0) {
      versions[existing] = record;
    } else {
      versions.push(record);
    }
    versionStore.set(record.resourceId, versions);
    return { success: true, data: undefined };
  },

  async findLatestVersion(resourceId) {
    const versions = versionStore.get(resourceId) ?? [];
    if (versions.length === 0) {
      return { success: true, data: null };
    }
    const latest = versions.reduce((a, b) => (a.version > b.version ? a : b));
    return { success: true, data: latest };
  },

  async findVersion(resourceId, version) {
    const versions = versionStore.get(resourceId) ?? [];
    const record = versions.find((v) => v.version === version);
    if (!record) {
      return { success: false, error: createNotFoundError(`Version ${version} not found`) };
    }
    return { success: true, data: record };
  },
};
