/**
 * Student Onboarding & Learning Journey — module barrel export.
 */

export {
  studentOnboardingService,
  createStudentOnboardingService,
  createOnboardingEventBus,
  onboardingEventBus,
  createInMemoryOnboardingStore,
  prismaOnboardingStore,
  DEFAULT_ONBOARDING_CONFIG,
  type StudentOnboardingDependencies,
} from "./student-onboarding.service";

export { createOnboardingWorkflowEngine, type OnboardingWorkflowDependencies } from "./onboarding-workflow.engine";

export { profileSetupEngine, createProfileSetupEngine } from "./engines/profile-setup.engine";
export {
  certificationSetupEngine,
  createCertificationSetupEngine,
} from "./engines/certification-setup.engine";
export { createAssessmentEngine } from "./engines/assessment.engine";
export { createLearningPlanEngine } from "./engines/learning-plan.engine";
export { dashboardStateEngine, createDashboardStateEngine } from "./engines/dashboard-state.engine";
export { createJourneyStateEngine } from "./engines/journey-state.engine";

export {
  aiBrainOnboardingAdapter,
  createAiBrainOnboardingAdapter,
} from "./adapters/ai-brain.adapter";
export {
  certificationOnboardingAdapter,
  createCertificationOnboardingAdapter,
} from "./adapters/certification.adapter";
export {
  learningWorkflowOnboardingAdapter,
  createLearningWorkflowOnboardingAdapter,
} from "./adapters/learning-workflow.adapter";
export {
  questionEngineOnboardingAdapter,
  createQuestionEngineOnboardingAdapter,
} from "./adapters/question-engine.adapter";
export {
  uploadCenterOnboardingAdapter,
  createUploadCenterOnboardingAdapter,
} from "./adapters/upload-center.adapter";
export {
  platformOnboardingAdapter,
  createPlatformOnboardingAdapter,
} from "./adapters/platform.adapter";

export {
  createOnboardingSession,
  createOnboardingProfile,
  createStudentProfileSeed,
} from "./factory/onboarding.factory";

export {
  success,
  failure,
  createServiceError,
  nowIso,
  generateOnboardingId,
  generateEventId,
  daysBetween,
  clamp,
  hoursToMinutes,
  OnboardingErrorCode,
} from "./utils/onboarding.utils";
