/**
 * Student Onboarding & Learning Journey — session and input context types.
 */

import type { SupportedLanguageCode } from "@/types/certification-management";
import type {
  ExperienceLevel,
  KnowledgeSelfRating,
  OnboardingPhase,
  OnboardingStatus,
  OnboardingStep,
  StudentJourneyPhase,
} from "./enums";
import type {
  DashboardState,
  InitialAssessmentProfile,
  LearningPlanBundle,
  OnboardingProfile,
} from "./models";

/** Step 1 — locale and profile preferences collected during onboarding. */
export type ProfileSetupData = {
  interfaceLanguage: SupportedLanguageCode | string;
  country: string;
  timezone: string;
  preferredStudyLanguage: SupportedLanguageCode | string;
  originalContentLanguage: SupportedLanguageCode | string;
};

/** Step 2 — certification target and study goals. */
export type CertificationSetupData = {
  certificationId: string;
  certificationVersionId: string;
  examDate: string;
  targetScore: number;
  studyHoursPerDay: number;
  experienceLevel: ExperienceLevel;
  currentKnowledge: KnowledgeSelfRating;
  /** Optional domain-level self ratings keyed by domain id. */
  domainKnowledge?: Record<string, KnowledgeSelfRating>;
};

/** Account creation payload — entry point for onboarding. */
export type AccountCreatedInput = {
  userId: string;
  email: string;
  name: string;
  createdAt?: string;
};

/** Mutable onboarding session tracking wizard progress. */
export type OnboardingSession = {
  id: string;
  userId: string;
  email: string;
  name: string;
  status: OnboardingStatus;
  currentStep: OnboardingStep;
  currentPhase: OnboardingPhase;
  completedSteps: OnboardingStep[];
  profileSetup?: ProfileSetupData;
  certificationSetup?: CertificationSetupData;
  assessment?: InitialAssessmentProfile;
  learningPlan?: LearningPlanBundle;
  dashboardState?: DashboardState;
  journeyPhase: StudentJourneyPhase;
  startedAt: string;
  updatedAt: string;
  completedAt?: string;
};

/** Aggregated onboarding context passed to engines after data collection. */
export type OnboardingContext = {
  session: OnboardingSession;
  profile: OnboardingProfile;
  account: AccountCreatedInput;
};

/** Partial update for advancing onboarding steps. */
export type OnboardingStepInput =
  | { step: "language_selection"; data: Pick<ProfileSetupData, "interfaceLanguage"> }
  | { step: "country"; data: Pick<ProfileSetupData, "country"> }
  | { step: "timezone"; data: Pick<ProfileSetupData, "timezone"> }
  | {
      step: "preferred_study_language";
      data: Pick<ProfileSetupData, "preferredStudyLanguage">;
    }
  | {
      step: "original_content_language";
      data: Pick<ProfileSetupData, "originalContentLanguage">;
    }
  | { step: "choose_certification"; data: Pick<CertificationSetupData, "certificationId"> }
  | {
      step: "certification_version";
      data: Pick<CertificationSetupData, "certificationVersionId">;
    }
  | { step: "exam_date"; data: Pick<CertificationSetupData, "examDate"> }
  | { step: "target_score"; data: Pick<CertificationSetupData, "targetScore"> }
  | {
      step: "study_hours_per_day";
      data: Pick<CertificationSetupData, "studyHoursPerDay">;
    }
  | {
      step: "experience_level";
      data: Pick<CertificationSetupData, "experienceLevel">;
    }
  | {
      step: "current_knowledge";
      data: Pick<
        CertificationSetupData,
        "currentKnowledge" | "domainKnowledge"
      >;
    };

/** Output from a completed onboarding workflow. */
export type OnboardingOutput = {
  session: OnboardingSession;
  profile: OnboardingProfile;
  assessment: InitialAssessmentProfile;
  learningPlan: LearningPlanBundle;
  dashboardState: DashboardState;
  journeyPhase: StudentJourneyPhase;
  completedAt: string;
};
