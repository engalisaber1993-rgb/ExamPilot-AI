/**
 * Student Onboarding — Step 1 Profile Setup Engine.
 */

import type {
  AccountCreatedInput,
  IProfileSetupEngine,
  OnboardingSession,
  OnboardingStepInput,
  ProfileSetupData,
} from "@/types/student-onboarding";
import {
  OnboardingPhase,
  OnboardingStep,
  STEP_1_STEPS,
  STEP_TO_PHASE,
} from "@/types/student-onboarding";
import { createOnboardingSession } from "../factory/onboarding.factory";
import {
  createServiceError,
  nowIso,
  success,
} from "../utils/onboarding.utils";
import { OnboardingErrorCode } from "@/types/student-onboarding";

const STEP_INPUT_MAP: Record<string, keyof ProfileSetupData> = {
  language_selection: "interfaceLanguage",
  country: "country",
  timezone: "timezone",
  preferred_study_language: "preferredStudyLanguage",
  original_content_language: "originalContentLanguage",
};

export function createProfileSetupEngine(): IProfileSetupEngine {
  return {
    initializeSession(input: AccountCreatedInput) {
      return createOnboardingSession(input);
    },

    applyStep(session, input) {
      const stepKey = input.step;
      const field = STEP_INPUT_MAP[stepKey];

      if (!field) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.VALIDATION_FAILED,
            `Invalid profile setup step: ${stepKey}`
          ),
        };
      }

      const profileSetup: ProfileSetupData = {
        interfaceLanguage: session.profileSetup?.interfaceLanguage ?? "en",
        country: session.profileSetup?.country ?? "",
        timezone: session.profileSetup?.timezone ?? "UTC",
        preferredStudyLanguage: session.profileSetup?.preferredStudyLanguage ?? "en",
        originalContentLanguage: session.profileSetup?.originalContentLanguage ?? "en",
        ...session.profileSetup,
        [field]: Object.values(input.data)[0],
      };

      const targetStep = stepKey as OnboardingStep;
      const updated = advanceSession(session, targetStep, profileSetup);
      return success(updated);
    },

    isPhaseComplete(session) {
      return STEP_1_STEPS.every(
        (step) =>
          step === OnboardingStep.ACCOUNT_CREATED ||
          session.completedSteps.includes(step)
      );
    },

    buildProfileSetup(session) {
      if (!this.isPhaseComplete(session)) return null;
      return session.profileSetup ?? null;
    },
  };
}

function advanceSession(
  session: OnboardingSession,
  step: OnboardingStep,
  profileSetup: ProfileSetupData
): OnboardingSession {
  const completedSteps = session.completedSteps.includes(step)
    ? session.completedSteps
    : [...session.completedSteps, step];

  const nextIndex = STEP_1_STEPS.indexOf(step) + 1;
  const nextStep =
    nextIndex < STEP_1_STEPS.length ? STEP_1_STEPS[nextIndex]! : OnboardingStep.CHOOSE_CERTIFICATION;

  return {
    ...session,
    profileSetup,
    completedSteps,
    currentStep: nextStep,
    currentPhase: STEP_TO_PHASE[nextStep],
    updatedAt: nowIso(),
  };
}

export const profileSetupEngine = createProfileSetupEngine();
