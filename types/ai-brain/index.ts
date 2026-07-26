/** AI Brain domain types — certification-agnostic intelligence engine. */

export type {
  LearningStyle,
  ProficiencyLevel,
  ContentType,
  StudyActivityType,
  PriorityLevel,
  RiskLevel,
  ConfidenceLevel,
  RecommendationCategory,
  PlanGranularity,
  EducationLevel,
  ContentSource,
} from "./common";

export type {
  StudentProfile,
  StudentProfileUpdate,
  StudyCapacity,
} from "./student-profile";

export type {
  QuestionAttempt,
  StudySession,
  TopicProgress,
  DomainProgress,
  ProgressSnapshot,
  DomainAnalysis,
  ProgressAnalysis,
} from "./progress";

export type {
  StudyRecommendation,
  DailyRecommendations,
  RecommendationContext,
} from "./recommendation";

export type {
  PlanItem,
  DailyPlan,
  WeeklyPlan,
  MonthlyPlan,
  PlanMilestone,
  PlannerInput,
  PlannerOutput,
} from "./planner";

export type {
  ReadinessFactor,
  ReadinessAssessment,
  ReadinessInput,
} from "./readiness";

export type {
  MistakeRecord,
  TopicStudyRecord,
  LearningHistoryEntry,
  WeakConcept,
  AIMemoryStore,
  MemoryQuery,
} from "./memory";

export type {
  ContentTopic,
  ContentDomain,
  ContentModule,
  CertificationContent,
  UniversalContentCatalog,
  ContentSearchQuery,
  ContentSearchResult,
} from "./content";

export type { BrainContext, BrainOutput, BrainConfig } from "./brain-context";
export { DEFAULT_BRAIN_CONFIG } from "./brain-context";
