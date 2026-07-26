/**
 * AI Tutor — Prisma-backed session store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import type { EntityId } from "@/types/certification-management";
import type { IAiTutorStore, TutorSession } from "@/types/ai-tutor";
import { TutorErrorCode } from "@/types/ai-tutor";
import { createServiceError, success } from "@/services/ai-tutor/utils/tutor.utils";

import { createPrismaEntityCollection } from "../base/entity-collection";

const sessions = createPrismaEntityCollection<TutorSession>(
  PlatformModule.AI_TUTOR,
  "session",
  (session) => ({
    ownerId: session.userId,
    status: session.status,
  })
);

export const prismaTutorStore: IAiTutorStore = {
  async saveSession(session) {
    await sessions.save(session);
    return success(session);
  },

  async getSession(sessionId) {
    return success(await sessions.findById(sessionId));
  },

  async updateSession(sessionId, patch) {
    const existing = await sessions.findById(sessionId);
    if (!existing) {
      return {
        success: false,
        error: createServiceError(TutorErrorCode.SESSION_NOT_FOUND, "Tutor session not found", {
          sessionId,
        }),
      };
    }
    const updated = { ...existing, ...patch, id: existing.id };
    await sessions.save(updated);
    return success(updated);
  },

  async listSessionsByUser(userId, limit = 20) {
    const items = (await sessions.filter((s) => s.userId === userId))
      .sort(
        (a, b) => new Date(b.lastActivityAt).getTime() - new Date(a.lastActivityAt).getTime()
      )
      .slice(0, limit);
    return success(items);
  },

  async deleteSession(sessionId: EntityId) {
    await sessions.softDelete(sessionId);
    return success(undefined);
  },
};
