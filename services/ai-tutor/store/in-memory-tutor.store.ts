/**
 * Enterprise AI Tutor Platform — in-memory session store.
 */

import type { EntityId } from "@/types/certification-management";
import type { IAiTutorStore, TutorSession } from "@/types/ai-tutor";
import { createServiceError, success } from "../utils/tutor.utils";
import { TutorErrorCode } from "@/types/ai-tutor";

export function createInMemoryTutorStore(): IAiTutorStore {
  const sessions = new Map<EntityId, TutorSession>();

  return {
    async saveSession(session) {
      sessions.set(session.id, { ...session });
      return success(session);
    },

    async getSession(sessionId) {
      const session = sessions.get(sessionId);
      return success(session ?? null);
    },

    async updateSession(sessionId, patch) {
      const existing = sessions.get(sessionId);
      if (!existing) {
        return {
          success: false,
          error: createServiceError(
            TutorErrorCode.SESSION_NOT_FOUND,
            "Tutor session not found",
            { sessionId }
          ),
        };
      }
      const updated = { ...existing, ...patch, id: existing.id };
      sessions.set(sessionId, updated);
      return success(updated);
    },

    async listSessionsByUser(userId, limit = 20) {
      const items = [...sessions.values()]
        .filter((s) => s.userId === userId)
        .sort(
          (a, b) =>
            new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime()
        )
        .slice(0, limit);
      return success(items);
    },

    async deleteSession(sessionId) {
      sessions.delete(sessionId);
      return success(undefined);
    },
  };
}

export const inMemoryTutorStore = createInMemoryTutorStore();
