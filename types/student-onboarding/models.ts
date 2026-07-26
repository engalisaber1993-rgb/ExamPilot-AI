/**
 * Student Onboarding & Learning Journey — domain models.
 */

import type { LearningStyle, ProficiencyLevel } from "@/types/ai-brain";
import type { DailyMission, WorkflowOutput } from "@/types/learning-workflow";
import type {
  WorkflowDailyPlan,
  WorkflowMonthlyPlan,
  WorkflowScheduleBundle,
  WorkflowWeeklyPlan,
  ReviewScheduleEntry,
  FlashcardScheduleEntry,
  QuestionScheduleEntry,
  MockExamScheduleEntry,
} from "@/types/learning-workflow";
import type { ExperienceLevel, KnowledgeSelfRating, StudentJourneyPhase } from "./enums";
import type { CertificationSetupData, ProfileSetupData } from "./context";

/** Unified student onboarding profile assembled from Steps 1 & 2. */
export type OnboardingProfile = {
  userId: string;
  email: string;
  name: string;
  locale: ProfileSetupData;
  certification: CertificationSetupData;
  /** Derived AI Brain proficiency mapping. */
  proficiencyLevel: ProficiencyLevel;
  /** Derived daily study capacity in minutes. */
  dailyStudyMinutes: number;
  createdAt: string;
};

/** AI-generated initial assessment from Step 3. */
export type InitialAssessmentProfile = {
  knowledgeLevel: ProficiencyLevel;
  knowledgeLevelScore: number;
  weakAreas: AssessmentArea[];
  strongAreas: AssessmentArea[];
  learningStyle: LearningStyle;
  estimatedReadiness: number;
  studyDurationDays: number;
  recommendedDifficulty: AssessmentDifficulty;
  generatedAt: string;
  rationale: string;
};

/** Topic or domain area signal from initial assessment. */
export type AssessmentArea = {
  id: string;
  name: string;
  score: number;
  domainId?: string;
};

/** Recommended study difficulty band. */
export type AssessmentDifficulty = "foundational" | "intermediate" | "advanced" | "adaptive";

/** Complete learning plan bundle from Step 4. */
export type LearningPlanBundle = {
  dailyPlan: WorkflowDailyPlan;
  weeklyPlan: WorkflowWeeklyPlan;
  monthlyPlan: WorkflowMonthlyPlan;
  reviewSchedule: ReviewScheduleEntry[];
  flashcardSchedule: FlashcardScheduleEntry[];
  practiceSchedule: QuestionScheduleEntry[];
  mockExamSchedule: MockExamScheduleEntry[];
  aiTutorSessions: AiTutorSessionSlot[];
  workflowOutput?: WorkflowOutput;
  generatedAt: string;
};

/** Scheduled AI tutor session slot. */
export type AiTutorSessionSlot = {
  id: string;
  topicId?: string;
  topicName: string;
  scheduledAt: string;
  durationMinutes: number;
  focus: string;
  priority: "critical" | "high" | "medium" | "low";
};

/** Dashboard state snapshot from Step 5. */
export type DashboardState = {
  todaysMission: DailyMission;
  upcomingTasks: UpcomingTask[];
  readiness: ReadinessSnapshot;
  progress: OnboardingProgressSnapshot;
  recommendations: DashboardRecommendation[];
  generatedAt: string;
};

/** Upcoming scheduled task for dashboard display. */
export type UpcomingTask = {
  id: string;
  title: string;
  type: "study" | "review" | "practice" | "flashcards" | "mock_exam" | "ai_tutor";
  scheduledAt: string;
  durationMinutes: number;
  priority: "critical" | "high" | "medium" | "low";
};

/** Readiness metrics for dashboard. */
export type ReadinessSnapshot = {
  score: number;
  targetScore: number;
  trend: "up" | "stable" | "down";
  daysUntilExam: number;
  onTrack: boolean;
  confidence: "low" | "moderate" | "high" | "very_high";
};

/** Progress metrics for dashboard. */
export type OnboardingProgressSnapshot = {
  overallMastery: number;
  domainsCompleted: number;
  totalDomains: number;
  studyStreak: number;
  weeklyStudyMinutes: number;
  weeklyGoalMinutes: number;
};

/** Dashboard recommendation item. */
export type DashboardRecommendation = {
  id: string;
  title: string;
  description: string;
  category: "study" | "review" | "practice" | "rest" | "mock_exam";
  topicId?: string;
  priority: "critical" | "high" | "medium" | "low";
};

/** Student journey state from Step 6. */
export type JourneyState = {
  userId: string;
  certificationId: string;
  phase: StudentJourneyPhase;
  previousPhase?: StudentJourneyPhase;
  transitionedAt: string;
  metadata: JourneyStateMetadata;
};

/** Extended journey metadata for state transitions. */
export type JourneyStateMetadata = {
  readinessScore: number;
  examDate: string;
  experienceLevel: ExperienceLevel;
  currentKnowledge: KnowledgeSelfRating;
  onboardingSessionId: string;
  scheduleBundle?: WorkflowScheduleBundle;
};

/** Maps experience level to proficiency for AI Brain integration. */
export const EXPERIENCE_TO_PROFICIENCY: Record<ExperienceLevel, ProficiencyLevel> = {
  none: "beginner",
  beginner: "beginner",
  intermediate: "intermediate",
  advanced: "advanced",
  expert: "expert",
};

/** Maps self-knowledge rating to numeric score (0–100). */
export const KNOWLEDGE_RATING_SCORE: Record<KnowledgeSelfRating, number> = {
  no_exposure: 10,
  basic: 30,
  moderate: 50,
  strong: 75,
  expert: 90,
};
