/**
 * Student Onboarding & Learning Journey — in-memory session store.
 */

import type {
  IOnboardingStore,
  JourneyState,
  OnboardingServiceResult,
  OnboardingSession,
} from "@/types/student-onboarding";
import { createServiceError, success } from "../utils/onboarding.utils";
import { OnboardingErrorCode } from "@/types/student-onboarding";

export function createInMemoryOnboardingStore(): IOnboardingStore {
  const sessions = new Map<string, OnboardingSession>();
  const sessionsByUser = new Map<string, string>();
  const journeyStates = new Map<string, JourneyState>();

  return {
    async saveSession(session) {
      try {
        sessions.set(session.id, { ...session });
        sessionsByUser.set(session.userId, session.id);
        return success(session);
      } catch (err) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.STORE_ERROR,
            "Failed to save onboarding session",
            { cause: String(err) }
          ),
        };
      }
    },

    async getSession(sessionId) {
      const session = sessions.get(sessionId) ?? null;
      return success(session);
    },

    async getSessionByUserId(userId) {
      const sessionId = sessionsByUser.get(userId);
      if (!sessionId) return success(null);
      return success(sessions.get(sessionId) ?? null);
    },

    async saveJourneyState(state) {
      try {
        journeyStates.set(state.userId, { ...state });
        return success(state);
      } catch (err) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.STORE_ERROR,
            "Failed to save journey state",
            { cause: String(err) }
          ),
        };
      }
    },

    async getJourneyState(userId) {
      return success(journeyStates.get(userId) ?? null);
    },
  };
}

export const inMemoryOnboardingStore = createInMemoryOnboardingStore();
