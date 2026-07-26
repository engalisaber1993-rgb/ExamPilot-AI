/**
 * Enterprise Question Engine — Timer engine.
 */

import type { ITimerEngine, QuestionServiceResult, TimerState } from "@/types/question-engine";
import { QuestionErrorCode } from "@/types/question-engine";
import { createServiceError, nowIso, success, failure } from "./utils/question.utils";

const timers = new Map<string, TimerState>();

export function createTimerEngine(): ITimerEngine {
  return {
    start(sessionId, totalSeconds) {
      const state: TimerState = {
        sessionId,
        totalSeconds,
        elapsedSeconds: 0,
        remainingSeconds: totalSeconds,
        isPaused: false,
        isExpired: false,
        lastTickAt: nowIso(),
      };
      timers.set(sessionId, state);
      return state;
    },

    tick(sessionId) {
      const state = timers.get(sessionId);
      if (!state) {
        return failure(createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Timer for ${sessionId} not found`));
      }
      if (state.isPaused || state.isExpired) return success(state);

      const now = Date.now();
      const last = new Date(state.lastTickAt).getTime();
      const delta = Math.floor((now - last) / 1000);
      if (delta <= 0) return success(state);

      state.elapsedSeconds += delta;
      if (state.totalSeconds !== undefined) {
        state.remainingSeconds = Math.max(0, state.totalSeconds - state.elapsedSeconds);
        if (state.remainingSeconds === 0) state.isExpired = true;
      }
      state.lastTickAt = nowIso();
      timers.set(sessionId, state);
      return success(state);
    },

    pause(sessionId) {
      const state = timers.get(sessionId);
      if (!state) {
        return failure(createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Timer for ${sessionId} not found`));
      }
      state.isPaused = true;
      state.lastTickAt = nowIso();
      timers.set(sessionId, state);
      return success(state);
    },

    resume(sessionId) {
      const state = timers.get(sessionId);
      if (!state) {
        return failure(createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Timer for ${sessionId} not found`));
      }
      state.isPaused = false;
      state.lastTickAt = nowIso();
      timers.set(sessionId, state);
      return success(state);
    },

    getState(sessionId) {
      const state = timers.get(sessionId);
      if (!state) {
        return failure(createServiceError(QuestionErrorCode.SESSION_NOT_FOUND, `Timer for ${sessionId} not found`));
      }
      return success(state);
    },

    isExpired(sessionId) {
      const state = timers.get(sessionId);
      return state?.isExpired ?? false;
    },
  };
}

export const timerEngine = createTimerEngine();
