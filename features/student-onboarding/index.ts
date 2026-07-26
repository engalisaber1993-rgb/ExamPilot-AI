/**
 * Student Onboarding & Learning Journey — feature module barrel.
 * Backend/service integration point — no UI components.
 */

export {
  STUDENT_ONBOARDING_MODULE,
  ONBOARDING_PHASE_LABELS,
  JOURNEY_PHASE_LABELS,
  EXPERIENCE_LEVEL_LABELS,
  OnboardingStep,
  OnboardingPhase,
  StudentJourneyPhase,
  ExperienceLevel,
  KnowledgeSelfRating,
  OnboardingStatus,
  OnboardingEventType,
  OnboardingErrorCode,
  STEP_1_STEPS,
  STEP_2_STEPS,
  ONBOARDING_STEP_ORDER,
  DEFAULT_ONBOARDING_CONFIG,
  studentOnboardingService,
  createStudentOnboardingService,
  onboardingEventBus,
  prismaOnboardingStore,
} from "./constants";

export type {
  OnboardingServiceResult,
  OnboardingSession,
  OnboardingContext,
  OnboardingOutput,
  OnboardingProfile,
  InitialAssessmentProfile,
  LearningPlanBundle,
  DashboardState,
  JourneyState,
  OnboardingStepInput,
  AccountCreatedInput,
  IStudentOnboardingService,
  IOnboardingWorkflowEngine,
  IOnboardingEventBus,
  IOnboardingStore,
} from "./constants";
