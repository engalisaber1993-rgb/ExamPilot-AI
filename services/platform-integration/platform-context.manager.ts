/**
 * Platform Integration Layer — session context manager.
 */

import type {
  IPlatformContextManager,
  PlatformContext,
  PlatformContextPatch,
  PlatformServiceResult,
} from "@/types/platform-integration";
import { PlatformErrorCode } from "@/types/platform-integration";
import {
  generateSessionId,
  nowIso,
  platformFailure,
  platformSuccess,
} from "./utils/platform.utils";

export function createPlatformContextManager(): IPlatformContextManager {
  const contexts = new Map<string, PlatformContext>();

  return {
    create(userId, auth): PlatformContext {
      const now = nowIso();
      const context: PlatformContext = {
        sessionId: generateSessionId(),
        userId,
        auth,
        language: auth.language,
        createdAt: now,
        updatedAt: now,
      };
      contexts.set(context.sessionId, context);
      return context;
    },

    get(sessionId: string): PlatformServiceResult<PlatformContext> {
      const context = contexts.get(sessionId);
      if (!context) {
        return platformFailure({
          code: PlatformErrorCode.CONTEXT_NOT_FOUND,
          message: `Platform context not found for session "${sessionId}"`,
        });
      }
      return platformSuccess(context);
    },

    update(
      sessionId: string,
      patch: PlatformContextPatch
    ): PlatformServiceResult<PlatformContext> {
      const existing = contexts.get(sessionId);
      if (!existing) {
        return platformFailure({
          code: PlatformErrorCode.CONTEXT_NOT_FOUND,
          message: `Platform context not found for session "${sessionId}"`,
        });
      }

      const updated: PlatformContext = {
        ...existing,
        ...patch,
        auth: patch.auth ? { ...existing.auth, ...patch.auth } : existing.auth,
        updatedAt: nowIso(),
      };
      contexts.set(sessionId, updated);
      return platformSuccess(updated);
    },

    delete(sessionId: string): void {
      contexts.delete(sessionId);
    },
  };
}

export const platformContextManager = createPlatformContextManager();
