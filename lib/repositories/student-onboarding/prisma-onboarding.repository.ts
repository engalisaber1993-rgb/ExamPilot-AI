/**
 * Student Onboarding — Prisma-backed session store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import type { IOnboardingStore, JourneyState, OnboardingSession } from "@/types/student-onboarding";
import { OnboardingErrorCode } from "@/types/student-onboarding";
import { createServiceError, success } from "@/services/student-onboarding/utils/onboarding.utils";

import { createPrismaEntityCollection } from "../base/entity-collection";

type JourneyStateEntity = JourneyState & { id: string };

const sessions = createPrismaEntityCollection<OnboardingSession>(
  PlatformModule.ONBOARDING,
  "session",
  (session) => ({
    ownerId: session.userId,
    status: session.status,
  })
);

const journeyStates = createPrismaEntityCollection<JourneyStateEntity>(
  PlatformModule.ONBOARDING,
  "journey_state",
  (state) => ({
    ownerId: state.userId,
    status: state.phase,
  })
);

export const prismaOnboardingStore: IOnboardingStore = {
  async saveSession(session) {
    try {
      await sessions.save(session);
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
    return success(await sessions.findById(sessionId));
  },

  async getSessionByUserId(userId) {
    return success(await sessions.findOne((session) => session.userId === userId));
  },

  async saveJourneyState(state) {
    try {
      const entity: JourneyStateEntity = { ...state, id: state.userId };
      await journeyStates.save(entity);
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
    const entity = await journeyStates.findById(userId);
    if (!entity) return success(null);
    const { id: _id, ...state } = entity;
    return success(state);
  },
};
