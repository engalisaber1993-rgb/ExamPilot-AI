/**
 * Student Onboarding & Learning Journey — type barrel export.
 */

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
  STEP_TO_PHASE,
} from "./enums";

export type {
  OnboardingStep as OnboardingStepValue,
  OnboardingPhase as OnboardingPhaseValue,
  StudentJourneyPhase as StudentJourneyPhaseValue,
  ExperienceLevel as ExperienceLevelValue,
  KnowledgeSelfRating as KnowledgeSelfRatingValue,
  OnboardingStatus as OnboardingStatusValue,
  OnboardingEventType as OnboardingEventTypeValue,
  OnboardingErrorCode as OnboardingErrorCodeValue,
} from "./enums";

export type { OnboardingServiceResult, OnboardingServiceError } from "./result";

export type {
  ProfileSetupData,
  CertificationSetupData,
  AccountCreatedInput,
  OnboardingSession,
  OnboardingContext,
  OnboardingStepInput,
  OnboardingOutput,
} from "./context";

export {
  EXPERIENCE_TO_PROFICIENCY,
  KNOWLEDGE_RATING_SCORE,
} from "./models";

export type {
  OnboardingProfile,
  InitialAssessmentProfile,
  AssessmentArea,
  AssessmentDifficulty,
  LearningPlanBundle,
  AiTutorSessionSlot,
  DashboardState,
  UpcomingTask,
  ReadinessSnapshot,
  OnboardingProgressSnapshot,
  DashboardRecommendation,
  JourneyState,
  JourneyStateMetadata,
} from "./models";

export type {
  OnboardingEventBase,
  SessionStartedEvent,
  StepCompletedEvent,
  PhaseCompletedEvent,
  AssessmentGeneratedEvent,
  LearningPlanGeneratedEvent,
  DashboardReadyEvent,
  JourneyInitializedEvent,
  OnboardingCompletedEvent,
  OnboardingFailedEvent,
  OnboardingEvent,
  OnboardingEventPayloadMap,
  OnboardingEventHandler,
} from "./events";

export type { IOnboardingStore } from "./store";

export type {
  IAiBrainOnboardingAdapter,
  ICertificationOnboardingAdapter,
  ILearningWorkflowOnboardingAdapter,
  IQuestionEngineOnboardingAdapter,
  IUploadCenterOnboardingAdapter,
  IPlatformOnboardingAdapter,
  OnboardingAdapterDependencies,
} from "./integration";

export type {
  IOnboardingEventBus,
  IProfileSetupEngine,
  ICertificationSetupEngine,
  IAssessmentEngine,
  ILearningPlanEngine,
  IDashboardStateEngine,
  IJourneyStateEngine,
  IOnboardingWorkflowEngine,
  IStudentOnboardingService,
  StudentOnboardingDependencies,
  OnboardingConfig,
} from "./services";

export { DEFAULT_ONBOARDING_CONFIG } from "./services";
