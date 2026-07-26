/**
 * Platform Integration Layer — runtime state manager.
 */

import type {
  IPlatformStateManager,
  PlatformLifecyclePhase,
  PlatformServiceResult,
  PlatformState,
  PlatformStatePatch,
} from "@/types/platform-integration";
import { PlatformErrorCode, PlatformLifecyclePhase as Phase } from "@/types/platform-integration";
import {
  nowIso,
  platformFailure,
  platformSuccess,
} from "./utils/platform.utils";

function createInitialState(sessionId: string): PlatformState {
  return {
    sessionId,
    phase: Phase.INITIALIZING,
    uploadIds: [],
    processingIds: [],
    publishedResourceIds: [],
    questionIds: [],
    flashcardCount: 0,
    mockExamIds: [],
    readinessScore: 0,
  };
}

export function createPlatformStateManager(): IPlatformStateManager {
  const states = new Map<string, PlatformState>();

  return {
    create(sessionId: string): PlatformState {
      const state = createInitialState(sessionId);
      states.set(sessionId, state);
      return state;
    },

    get(sessionId: string): PlatformServiceResult<PlatformState> {
      const state = states.get(sessionId);
      if (!state) {
        return platformFailure({
          code: PlatformErrorCode.CONTEXT_NOT_FOUND,
          message: `Platform state not found for session "${sessionId}"`,
        });
      }
      return platformSuccess(state);
    },

    update(
      sessionId: string,
      patch: PlatformStatePatch
    ): PlatformServiceResult<PlatformState> {
      const existing = states.get(sessionId);
      if (!existing) {
        return platformFailure({
          code: PlatformErrorCode.CONTEXT_NOT_FOUND,
          message: `Platform state not found for session "${sessionId}"`,
        });
      }

      const updated: PlatformState = { ...existing, ...patch };
      states.set(sessionId, updated);
      return platformSuccess(updated);
    },

    setPhase(
      sessionId: string,
      phase: PlatformLifecyclePhase
    ): PlatformServiceResult<PlatformState> {
      return this.update(sessionId, { phase });
    },

    delete(sessionId: string): void {
      states.delete(sessionId);
    },
  };
}

export const platformStateManager = createPlatformStateManager();
