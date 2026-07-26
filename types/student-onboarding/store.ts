/**
 * Student Onboarding & Learning Journey — persistence store contract.
 */

import type { OnboardingSession } from "./context";
import type { JourneyState } from "./models";
import type { OnboardingServiceResult } from "./result";

/** In-memory or persistent store for onboarding sessions and journey state. */
export interface IOnboardingStore {
  saveSession(session: OnboardingSession): Promise<OnboardingServiceResult<OnboardingSession>>;
  getSession(sessionId: string): Promise<OnboardingServiceResult<OnboardingSession | null>>;
  getSessionByUserId(userId: string): Promise<OnboardingServiceResult<OnboardingSession | null>>;
  saveJourneyState(state: JourneyState): Promise<OnboardingServiceResult<JourneyState>>;
  getJourneyState(userId: string): Promise<OnboardingServiceResult<JourneyState | null>>;
}
