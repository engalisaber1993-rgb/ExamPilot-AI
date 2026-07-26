/**
 * Student Onboarding & Learning Journey — feature module constants.
 */

export const STUDENT_ONBOARDING_MODULE = "student-onboarding" as const;

export const ONBOARDING_PHASE_LABELS = {
  step_1_profile: "Profile & Locale",
  step_2_certification: "Certification & Goals",
  step_3_assessment: "AI Assessment",
  step_4_learning_plan: "Learning Plan",
  step_5_dashboard: "Dashboard",
  step_6_journey: "Journey State",
} as const;

export const JOURNEY_PHASE_LABELS = {
  not_started: "Not Started",
  learning: "Learning",
  review: "Review",
  practice: "Practice",
  mock_exam: "Mock Exam",
  exam_ready: "Exam Ready",
  completed: "Completed",
} as const;

export const EXPERIENCE_LEVEL_LABELS = {
  none: "No Experience",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
} as const;

export {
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
} from "@/types/student-onboarding";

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
} from "@/types/student-onboarding";

export {
  studentOnboardingService,
  createStudentOnboardingService,
  onboardingEventBus,
  prismaOnboardingStore,
} from "@/services/student-onboarding";
