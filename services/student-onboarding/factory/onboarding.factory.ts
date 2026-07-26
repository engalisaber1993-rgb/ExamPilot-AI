/**
 * Student Onboarding & Learning Journey — entity factory.
 */

import type {
  AccountCreatedInput,
  CertificationSetupData,
  OnboardingProfile,
  OnboardingSession,
  ProfileSetupData,
} from "@/types/student-onboarding";
import {
  EXPERIENCE_TO_PROFICIENCY,
  OnboardingPhase,
  OnboardingStatus,
  OnboardingStep,
  StudentJourneyPhase,
} from "@/types/student-onboarding";
import {
  generateOnboardingId,
  getInitials,
  hoursToMinutes,
  nowIso,
} from "../utils/onboarding.utils";

export function createOnboardingSession(input: AccountCreatedInput): OnboardingSession {
  const now = nowIso();
  return {
    id: generateOnboardingId("session"),
    userId: input.userId,
    email: input.email,
    name: input.name,
    status: OnboardingStatus.IN_PROGRESS,
    currentStep: OnboardingStep.ACCOUNT_CREATED,
    currentPhase: OnboardingPhase.STEP_1_PROFILE,
    completedSteps: [OnboardingStep.ACCOUNT_CREATED],
    journeyPhase: StudentJourneyPhase.NOT_STARTED,
    startedAt: now,
    updatedAt: now,
  };
}

export function createOnboardingProfile(
  account: AccountCreatedInput,
  locale: ProfileSetupData,
  certification: CertificationSetupData
): OnboardingProfile {
  return {
    userId: account.userId,
    email: account.email,
    name: account.name,
    locale,
    certification,
    proficiencyLevel: EXPERIENCE_TO_PROFICIENCY[certification.experienceLevel],
    dailyStudyMinutes: hoursToMinutes(certification.studyHoursPerDay),
    createdAt: account.createdAt ?? nowIso(),
  };
}

export function createStudentProfileSeed(
  profile: OnboardingProfile,
  certificationName: string
) {
  return {
    id: profile.userId,
    name: profile.name,
    email: profile.email,
    preferredLanguage: profile.locale.preferredStudyLanguage,
    learningStyle: "mixed" as const,
    educationLevel: "professional" as const,
    targetCertificationId: profile.certification.certificationId,
    targetCertificationName: certificationName,
    targetExamDate: profile.certification.examDate,
    dailyAvailableMinutes: profile.dailyStudyMinutes,
    currentLevel: profile.proficiencyLevel,
    timezone: profile.locale.timezone,
    memberSince: profile.createdAt,
    weeklyGoalHours: profile.certification.studyHoursPerDay * 6,
    avatarInitials: getInitials(profile.name),
  };
}
