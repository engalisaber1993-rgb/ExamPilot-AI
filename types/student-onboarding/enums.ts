/**
 * Student Onboarding & Learning Journey — domain enumerations.
 */

/** Individual onboarding wizard steps in execution order. */
export const OnboardingStep = {
  ACCOUNT_CREATED: "account_created",
  LANGUAGE_SELECTION: "language_selection",
  COUNTRY: "country",
  TIMEZONE: "timezone",
  PREFERRED_STUDY_LANGUAGE: "preferred_study_language",
  ORIGINAL_CONTENT_LANGUAGE: "original_content_language",
  CHOOSE_CERTIFICATION: "choose_certification",
  CERTIFICATION_VERSION: "certification_version",
  EXAM_DATE: "exam_date",
  TARGET_SCORE: "target_score",
  STUDY_HOURS_PER_DAY: "study_hours_per_day",
  EXPERIENCE_LEVEL: "experience_level",
  CURRENT_KNOWLEDGE: "current_knowledge",
  AI_ASSESSMENT: "ai_assessment",
  LEARNING_PLAN: "learning_plan",
  DASHBOARD_STATE: "dashboard_state",
  JOURNEY_STATE: "journey_state",
  COMPLETED: "completed",
} as const;

export type OnboardingStep =
  (typeof OnboardingStep)[keyof typeof OnboardingStep];

/** High-level onboarding phases grouping wizard steps. */
export const OnboardingPhase = {
  STEP_1_PROFILE: "step_1_profile",
  STEP_2_CERTIFICATION: "step_2_certification",
  STEP_3_ASSESSMENT: "step_3_assessment",
  STEP_4_LEARNING_PLAN: "step_4_learning_plan",
  STEP_5_DASHBOARD: "step_5_dashboard",
  STEP_6_JOURNEY: "step_6_journey",
} as const;

export type OnboardingPhase =
  (typeof OnboardingPhase)[keyof typeof OnboardingPhase];

/** Post-onboarding student journey lifecycle states. */
export const StudentJourneyPhase = {
  NOT_STARTED: "not_started",
  LEARNING: "learning",
  REVIEW: "review",
  PRACTICE: "practice",
  MOCK_EXAM: "mock_exam",
  EXAM_READY: "exam_ready",
  COMPLETED: "completed",
} as const;

export type StudentJourneyPhase =
  (typeof StudentJourneyPhase)[keyof typeof StudentJourneyPhase];

/** Self-reported professional experience band. */
export const ExperienceLevel = {
  NONE: "none",
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
  EXPERT: "expert",
} as const;

export type ExperienceLevel =
  (typeof ExperienceLevel)[keyof typeof ExperienceLevel];

/** Self-assessed knowledge rating for onboarding assessment seed. */
export const KnowledgeSelfRating = {
  NO_EXPOSURE: "no_exposure",
  BASIC: "basic",
  MODERATE: "moderate",
  STRONG: "strong",
  EXPERT: "expert",
} as const;

export type KnowledgeSelfRating =
  (typeof KnowledgeSelfRating)[keyof typeof KnowledgeSelfRating];

/** Onboarding session lifecycle status. */
export const OnboardingStatus = {
  IN_PROGRESS: "in_progress",
  ASSESSMENT_PENDING: "assessment_pending",
  PLAN_GENERATING: "plan_generating",
  COMPLETED: "completed",
  ABANDONED: "abandoned",
} as const;

export type OnboardingStatus =
  (typeof OnboardingStatus)[keyof typeof OnboardingStatus];

/** Internal onboarding event types for the module event bus. */
export const OnboardingEventType = {
  SESSION_STARTED: "OnboardingSessionStarted",
  STEP_COMPLETED: "OnboardingStepCompleted",
  PHASE_COMPLETED: "OnboardingPhaseCompleted",
  ASSESSMENT_GENERATED: "OnboardingAssessmentGenerated",
  LEARNING_PLAN_GENERATED: "OnboardingLearningPlanGenerated",
  DASHBOARD_READY: "OnboardingDashboardReady",
  JOURNEY_INITIALIZED: "OnboardingJourneyInitialized",
  ONBOARDING_COMPLETED: "OnboardingCompleted",
  ONBOARDING_FAILED: "OnboardingFailed",
} as const;

export type OnboardingEventType =
  (typeof OnboardingEventType)[keyof typeof OnboardingEventType];

/** Standard onboarding error codes. */
export const OnboardingErrorCode = {
  NOT_FOUND: "NOT_FOUND",
  VALIDATION_FAILED: "VALIDATION_FAILED",
  STEP_OUT_OF_ORDER: "STEP_OUT_OF_ORDER",
  SESSION_EXPIRED: "SESSION_EXPIRED",
  ASSESSMENT_FAILED: "ASSESSMENT_FAILED",
  PLAN_GENERATION_FAILED: "PLAN_GENERATION_FAILED",
  ENGINE_UNAVAILABLE: "ENGINE_UNAVAILABLE",
  STORE_ERROR: "STORE_ERROR",
  ALREADY_COMPLETED: "ALREADY_COMPLETED",
} as const;

export type OnboardingErrorCode =
  (typeof OnboardingErrorCode)[keyof typeof OnboardingErrorCode];

/** Ordered steps for Step 1 — profile & locale setup. */
export const STEP_1_STEPS: OnboardingStep[] = [
  OnboardingStep.ACCOUNT_CREATED,
  OnboardingStep.LANGUAGE_SELECTION,
  OnboardingStep.COUNTRY,
  OnboardingStep.TIMEZONE,
  OnboardingStep.PREFERRED_STUDY_LANGUAGE,
  OnboardingStep.ORIGINAL_CONTENT_LANGUAGE,
];

/** Ordered steps for Step 2 — certification & goals. */
export const STEP_2_STEPS: OnboardingStep[] = [
  OnboardingStep.CHOOSE_CERTIFICATION,
  OnboardingStep.CERTIFICATION_VERSION,
  OnboardingStep.EXAM_DATE,
  OnboardingStep.TARGET_SCORE,
  OnboardingStep.STUDY_HOURS_PER_DAY,
  OnboardingStep.EXPERIENCE_LEVEL,
  OnboardingStep.CURRENT_KNOWLEDGE,
];

/** Full onboarding step sequence. */
export const ONBOARDING_STEP_ORDER: OnboardingStep[] = [
  ...STEP_1_STEPS,
  ...STEP_2_STEPS,
  OnboardingStep.AI_ASSESSMENT,
  OnboardingStep.LEARNING_PLAN,
  OnboardingStep.DASHBOARD_STATE,
  OnboardingStep.JOURNEY_STATE,
  OnboardingStep.COMPLETED,
];

/** Maps each step to its parent phase. */
export const STEP_TO_PHASE: Record<OnboardingStep, OnboardingPhase> = {
  [OnboardingStep.ACCOUNT_CREATED]: OnboardingPhase.STEP_1_PROFILE,
  [OnboardingStep.LANGUAGE_SELECTION]: OnboardingPhase.STEP_1_PROFILE,
  [OnboardingStep.COUNTRY]: OnboardingPhase.STEP_1_PROFILE,
  [OnboardingStep.TIMEZONE]: OnboardingPhase.STEP_1_PROFILE,
  [OnboardingStep.PREFERRED_STUDY_LANGUAGE]: OnboardingPhase.STEP_1_PROFILE,
  [OnboardingStep.ORIGINAL_CONTENT_LANGUAGE]: OnboardingPhase.STEP_1_PROFILE,
  [OnboardingStep.CHOOSE_CERTIFICATION]: OnboardingPhase.STEP_2_CERTIFICATION,
  [OnboardingStep.CERTIFICATION_VERSION]: OnboardingPhase.STEP_2_CERTIFICATION,
  [OnboardingStep.EXAM_DATE]: OnboardingPhase.STEP_2_CERTIFICATION,
  [OnboardingStep.TARGET_SCORE]: OnboardingPhase.STEP_2_CERTIFICATION,
  [OnboardingStep.STUDY_HOURS_PER_DAY]: OnboardingPhase.STEP_2_CERTIFICATION,
  [OnboardingStep.EXPERIENCE_LEVEL]: OnboardingPhase.STEP_2_CERTIFICATION,
  [OnboardingStep.CURRENT_KNOWLEDGE]: OnboardingPhase.STEP_2_CERTIFICATION,
  [OnboardingStep.AI_ASSESSMENT]: OnboardingPhase.STEP_3_ASSESSMENT,
  [OnboardingStep.LEARNING_PLAN]: OnboardingPhase.STEP_4_LEARNING_PLAN,
  [OnboardingStep.DASHBOARD_STATE]: OnboardingPhase.STEP_5_DASHBOARD,
  [OnboardingStep.JOURNEY_STATE]: OnboardingPhase.STEP_6_JOURNEY,
  [OnboardingStep.COMPLETED]: OnboardingPhase.STEP_6_JOURNEY,
};
