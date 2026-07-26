/**
 * AI Memory — stores learning history, mistakes, and weak concepts.
 * In-memory store today; designed for database persistence in Phase 2.
 */

import type {
  AIMemoryStore,
  LearningHistoryEntry,
  MemoryQuery,
  MistakeRecord,
  TopicStudyRecord,
  WeakConcept,
} from "@/types/ai-brain";
import { generateId } from "../utils/math.utils";

const memoryStores = new Map<string, AIMemoryStore>();

function storeKey(userId: string, certificationId: string): string {
  return `${userId}:${certificationId}`;
}

function addHistoryEntry(
  store: AIMemoryStore,
  entry: Omit<LearningHistoryEntry, "id">
): LearningHistoryEntry {
  const record: LearningHistoryEntry = {
    id: generateId("history"),
    ...entry,
  };
  store.learningHistory.unshift(record);

  if (store.learningHistory.length > 500) {
    store.learningHistory = store.learningHistory.slice(0, 500);
  }

  return record;
}

function upsertWeakConcept(store: AIMemoryStore, concept: WeakConcept): void {
  const existing = store.weakConcepts.find(
    (c) => c.conceptId === concept.conceptId
  );
  if (existing) {
    existing.failureCount += 1;
    existing.lastFailedAt = concept.lastFailedAt;
  } else {
    store.weakConcepts.push(concept);
  }
}

export const aiMemoryEngine = {
  initialize(store: AIMemoryStore): AIMemoryStore {
    const key = storeKey(store.userId, store.certificationId);
    memoryStores.set(key, { ...store });
    return memoryStores.get(key)!;
  },

  getStore(userId: string, certificationId: string): AIMemoryStore | null {
    return memoryStores.get(storeKey(userId, certificationId)) ?? null;
  },

  getOrCreate(userId: string, certificationId: string): AIMemoryStore {
    const existing = this.getStore(userId, certificationId);
    if (existing) return existing;

    const store: AIMemoryStore = {
      userId,
      certificationId,
      studiedTopics: [],
      mistakes: [],
      weakConcepts: [],
      learningHistory: [],
      lastUpdatedAt: new Date().toISOString(),
    };
    return this.initialize(store);
  },

  recordStudySession(
    userId: string,
    certificationId: string,
    topicId: string,
    topicName: string,
    domainId: string,
    minutes: number,
    mastery: number
  ): TopicStudyRecord {
    const store = this.getOrCreate(userId, certificationId);
    const now = new Date().toISOString();

    const existing = store.studiedTopics.find((t) => t.topicId === topicId);
    if (existing) {
      existing.lastStudiedAt = now;
      existing.totalSessions += 1;
      existing.totalMinutes += minutes;
      existing.currentMastery = mastery;
      existing.peakMastery = Math.max(existing.peakMastery, mastery);
    } else {
      store.studiedTopics.push({
        topicId,
        topicName,
        domainId,
        firstStudiedAt: now,
        lastStudiedAt: now,
        totalSessions: 1,
        totalMinutes: minutes,
        peakMastery: mastery,
        currentMastery: mastery,
      });
    }

    addHistoryEntry(store, {
      certificationId,
      activityType: "study_session",
      topicId,
      domainId,
      description: `Studied ${topicName} for ${minutes} minutes`,
      occurredAt: now,
    });

    store.lastUpdatedAt = now;
    return store.studiedTopics.find((t) => t.topicId === topicId)!;
  },

  recordMistake(
    userId: string,
    certificationId: string,
    mistake: Omit<
      MistakeRecord,
      "id" | "reviewCount" | "lastReviewedAt" | "resolved"
    >
  ): MistakeRecord {
    const store = this.getOrCreate(userId, certificationId);
    const now = new Date().toISOString();

    const record: MistakeRecord = {
      id: generateId("mistake"),
      ...mistake,
      reviewCount: 0,
      lastReviewedAt: null,
      resolved: false,
    };

    store.mistakes.push(record);

    upsertWeakConcept(store, {
      conceptId: mistake.questionId,
      topicId: mistake.topicId,
      domainId: mistake.domainId,
      label: mistake.questionSummary,
      failureCount: 1,
      lastFailedAt: now,
      mastery: 0,
    });

    addHistoryEntry(store, {
      certificationId,
      activityType: "mistake_reviewed",
      topicId: mistake.topicId,
      domainId: mistake.domainId,
      description: `Incorrect answer: ${mistake.questionSummary}`,
      occurredAt: now,
    });

    store.lastUpdatedAt = now;
    return record;
  },

  queryHistory(query: MemoryQuery): LearningHistoryEntry[] {
    const store = this.getStore(query.userId, query.certificationId);
    if (!store) return [];

    let results = store.learningHistory;

    if (query.topicId) {
      results = results.filter((e) => e.topicId === query.topicId);
    }
    if (query.domainId) {
      results = results.filter((e) => e.domainId === query.domainId);
    }
    if (query.since) {
      const since = new Date(query.since);
      results = results.filter((e) => new Date(e.occurredAt) >= since);
    }

    results.sort(
      (a, b) =>
        new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime()
    );

    return query.limit ? results.slice(0, query.limit) : results;
  },

  getWeakConcepts(userId: string, certificationId: string): WeakConcept[] {
    const store = this.getStore(userId, certificationId);
    if (!store) return [];
    return [...store.weakConcepts].sort(
      (a, b) => b.failureCount - a.failureCount
    );
  },

  getUnresolvedMistakes(
    userId: string,
    certificationId: string
  ): MistakeRecord[] {
    const store = this.getStore(userId, certificationId);
    if (!store) return [];
    return store.mistakes.filter((m) => !m.resolved);
  },

  markMistakeReviewed(
    userId: string,
    certificationId: string,
    mistakeId: string
  ): MistakeRecord | null {
    const store = this.getStore(userId, certificationId);
    if (!store) return null;

    const mistake = store.mistakes.find((m) => m.id === mistakeId);
    if (!mistake) return null;

    mistake.reviewCount += 1;
    mistake.lastReviewedAt = new Date().toISOString();
    if (mistake.reviewCount >= 3) {
      mistake.resolved = true;
    }

    store.lastUpdatedAt = new Date().toISOString();
    return mistake;
  },

  exportStore(userId: string, certificationId: string): AIMemoryStore | null {
    const store = this.getStore(userId, certificationId);
    return store ? { ...store } : null;
  },
} as const;
