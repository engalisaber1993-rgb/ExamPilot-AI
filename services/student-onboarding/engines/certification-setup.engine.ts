/**
 * Student Onboarding — Step 2 Certification Setup Engine.
 */

import type {
  CertificationSetupData,
  ICertificationOnboardingAdapter,
  ICertificationSetupEngine,
  OnboardingSession,
  OnboardingStepInput,
} from "@/types/student-onboarding";
import {
  DEFAULT_ONBOARDING_CONFIG,
  OnboardingStep,
  STEP_2_STEPS,
  STEP_TO_PHASE,
  OnboardingErrorCode,
} from "@/types/student-onboarding";
import { certificationOnboardingAdapter } from "../adapters/certification.adapter";
import {
  clamp,
  createServiceError,
  nowIso,
  success,
} from "../utils/onboarding.utils";

const STEP_FIELD_MAP: Record<
  string,
  keyof CertificationSetupData | "domainKnowledge"
> = {
  choose_certification: "certificationId",
  certification_version: "certificationVersionId",
  exam_date: "examDate",
  target_score: "targetScore",
  study_hours_per_day: "studyHoursPerDay",
  experience_level: "experienceLevel",
  current_knowledge: "currentKnowledge",
};

export function createCertificationSetupEngine(
  certificationAdapter: ICertificationOnboardingAdapter
): ICertificationSetupEngine {
  return {
    async applyStep(session, input) {
      const stepKey = input.step;
      const field = STEP_FIELD_MAP[stepKey];

      if (!field) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.VALIDATION_FAILED,
            `Invalid certification setup step: ${stepKey}`
          ),
        };
      }

      const validationError = validateField(stepKey, input);
      if (validationError) {
        return { success: false, error: validationError };
      }

      if (stepKey === "choose_certification" || stepKey === "certification_version") {
        const certId =
          stepKey === "choose_certification"
            ? (input.data as { certificationId: string }).certificationId
            : session.certificationSetup?.certificationId;
        const versionId =
          stepKey === "certification_version"
            ? (input.data as { certificationVersionId: string }).certificationVersionId
            : session.certificationSetup?.certificationVersionId;

        if (certId && versionId) {
          const validResult = await certificationAdapter.validateCertificationSelection(
            certId,
            versionId
          );
          if (!validResult.success) return validResult;
        }
      }

      const setup = buildCertificationSetup(session, input);
      const targetStep = stepKey as OnboardingStep;
      const updated = advanceSession(session, targetStep, setup);

      return success(updated);
    },

    isPhaseComplete(session) {
      return STEP_2_STEPS.every((step) => session.completedSteps.includes(step));
    },

    async validateSetup(session) {
      if (!this.isPhaseComplete(session) || !session.certificationSetup) {
        return {
          success: false,
          error: createServiceError(
            OnboardingErrorCode.VALIDATION_FAILED,
            "Certification setup is incomplete"
          ),
        };
      }

      const { certificationId, certificationVersionId } = session.certificationSetup;
      const validResult = await certificationAdapter.validateCertificationSelection(
        certificationId,
        certificationVersionId
      );

      if (!validResult.success) return validResult;
      return success(session.certificationSetup);
    },
  };
}

function validateField(stepKey: string, input: OnboardingStepInput) {
  if (stepKey === "target_score") {
    const score = (input.data as { targetScore: number }).targetScore;
    if (score < 0 || score > 100) {
      return createServiceError(
        OnboardingErrorCode.VALIDATION_FAILED,
        "Target score must be between 0 and 100"
      );
    }
  }

  if (stepKey === "study_hours_per_day") {
    const hours = (input.data as { studyHoursPerDay: number }).studyHoursPerDay;
    if (
      hours < DEFAULT_ONBOARDING_CONFIG.minStudyHoursPerDay ||
      hours > DEFAULT_ONBOARDING_CONFIG.maxStudyHoursPerDay
    ) {
      return createServiceError(
        OnboardingErrorCode.VALIDATION_FAILED,
        `Study hours must be between ${DEFAULT_ONBOARDING_CONFIG.minStudyHoursPerDay} and ${DEFAULT_ONBOARDING_CONFIG.maxStudyHoursPerDay}`
      );
    }
  }

  if (stepKey === "exam_date") {
    const examDate = new Date((input.data as { examDate: string }).examDate);
    if (examDate.getTime() <= Date.now()) {
      return createServiceError(
        OnboardingErrorCode.VALIDATION_FAILED,
        "Exam date must be in the future"
      );
    }
  }

  return null;
}

function buildCertificationSetup(
  session: OnboardingSession,
  input: OnboardingStepInput
): CertificationSetupData {
  const existing = session.certificationSetup;
  const base: CertificationSetupData = {
    certificationId: existing?.certificationId ?? "",
    certificationVersionId: existing?.certificationVersionId ?? "",
    examDate: existing?.examDate ?? "",
    targetScore: existing?.targetScore ?? DEFAULT_ONBOARDING_CONFIG.defaultTargetScore,
    studyHoursPerDay: existing?.studyHoursPerDay ?? 1,
    experienceLevel: existing?.experienceLevel ?? "beginner",
    currentKnowledge: existing?.currentKnowledge ?? "basic",
    domainKnowledge: existing?.domainKnowledge,
  };

  const stepKey = input.step;

  switch (stepKey) {
    case "choose_certification":
      return { ...base, certificationId: input.data.certificationId };
    case "certification_version":
      return { ...base, certificationVersionId: input.data.certificationVersionId };
    case "exam_date":
      return { ...base, examDate: input.data.examDate };
    case "target_score":
      return { ...base, targetScore: clamp(input.data.targetScore, 0, 100) };
    case "study_hours_per_day":
      return {
        ...base,
        studyHoursPerDay: clamp(
          input.data.studyHoursPerDay,
          DEFAULT_ONBOARDING_CONFIG.minStudyHoursPerDay,
          DEFAULT_ONBOARDING_CONFIG.maxStudyHoursPerDay
        ),
      };
    case "experience_level":
      return { ...base, experienceLevel: input.data.experienceLevel };
    case "current_knowledge":
      return {
        ...base,
        currentKnowledge: input.data.currentKnowledge,
        domainKnowledge: input.data.domainKnowledge ?? base.domainKnowledge,
      };
    default:
      return base;
  }
}

function advanceSession(
  session: OnboardingSession,
  step: OnboardingStep,
  certificationSetup: CertificationSetupData
): OnboardingSession {
  const completedSteps = session.completedSteps.includes(step)
    ? session.completedSteps
    : [...session.completedSteps, step];

  const nextIndex = STEP_2_STEPS.indexOf(step) + 1;
  const nextStep =
    nextIndex < STEP_2_STEPS.length
      ? STEP_2_STEPS[nextIndex]!
      : OnboardingStep.AI_ASSESSMENT;

  return {
    ...session,
    certificationSetup,
    completedSteps,
    currentStep: nextStep,
    currentPhase: STEP_TO_PHASE[nextStep],
    updatedAt: nowIso(),
  };
}

export const certificationSetupEngine =
  createCertificationSetupEngine(certificationOnboardingAdapter);
