/**
 * Enterprise Live Dashboard — widget registry types.
 */

import type {
  WidgetCategoryValue,
  WidgetIdValue,
  WidgetSizeValue,
  WidgetStatusValue,
} from "./enums";

export type {
  WidgetCategoryValue,
  WidgetIdValue,
  WidgetSizeValue,
  WidgetStatusValue,
} from "./enums";
import type { LiveDashboardSnapshot } from "./models";
import type { DashboardServiceError } from "./result";

/** Maps widget IDs to their data types from the snapshot. */
export type WidgetDataMap = {
  hero: LiveDashboardSnapshot["hero"];
  "todays-mission": LiveDashboardSnapshot["todaysMission"];
  "study-progress": LiveDashboardSnapshot["studyProgress"];
  "todays-flashcards": LiveDashboardSnapshot["todaysFlashcards"];
  "todays-questions": LiveDashboardSnapshot["todaysQuestions"];
  "todays-reviews": LiveDashboardSnapshot["todaysReviews"];
  "upcoming-mock-exams": LiveDashboardSnapshot["upcomingMockExams"];
  "weak-areas": LiveDashboardSnapshot["weakAreas"];
  "strong-areas": LiveDashboardSnapshot["strongAreas"];
  "knowledge-map": LiveDashboardSnapshot["knowledgeMap"];
  "ai-coach": LiveDashboardSnapshot["aiCoach"];
  "study-calendar": LiveDashboardSnapshot["studyCalendar"];
  "recent-activity": LiveDashboardSnapshot["recentActivity"];
  achievements: LiveDashboardSnapshot["achievements"];
  xp: LiveDashboardSnapshot["xp"];
  level: LiveDashboardSnapshot["level"];
  "study-streak": LiveDashboardSnapshot["studyStreak"];
  "weekly-progress": LiveDashboardSnapshot["weeklyProgress"];
  "monthly-progress": LiveDashboardSnapshot["monthlyProgress"];
  "study-time": LiveDashboardSnapshot["studyTime"];
  accuracy: LiveDashboardSnapshot["accuracy"];
  "predicted-exam-score": LiveDashboardSnapshot["predictedExamScore"];
  "readiness-score": LiveDashboardSnapshot["readinessScore"];
  "burnout-risk": LiveDashboardSnapshot["burnoutRisk"];
  "focus-score": LiveDashboardSnapshot["focusScore"];
  "learning-velocity": LiveDashboardSnapshot["learningVelocity"];
  "recommended-resources": LiveDashboardSnapshot["recommendedResources"];
  "recommended-videos": LiveDashboardSnapshot["recommendedVideos"];
  "recommended-community": LiveDashboardSnapshot["recommendedCommunity"];
  "latest-uploads": LiveDashboardSnapshot["latestUploads"];
  "official-updates": LiveDashboardSnapshot["officialUpdates"];
  notifications: LiveDashboardSnapshot["notifications"];
  "quick-actions": LiveDashboardSnapshot["quickActions"];
  "continue-learning": LiveDashboardSnapshot["continueLearning"];
  "resume-mock-exam": LiveDashboardSnapshot["resumeMockExam"];
  "review-weak-areas": LiveDashboardSnapshot["reviewWeakAreas"];
  "ai-tutor": LiveDashboardSnapshot["aiTutor"];
  "upload-resource": LiveDashboardSnapshot["uploadResource"];
};

/** Widget definition registered in the widget registry. */
export type WidgetDefinition<TId extends WidgetIdValue = WidgetIdValue> = {
  id: TId;
  title: string;
  description?: string;
  category: WidgetCategoryValue;
  defaultSize: WidgetSizeValue;
  refreshIntervalMs?: number;
  extractData: (snapshot: LiveDashboardSnapshot) => WidgetDataMap[TId];
  isEmpty: (data: WidgetDataMap[TId]) => boolean;
};

/** Runtime widget instance created by the widget factory. */
export type WidgetInstance<TId extends WidgetIdValue = WidgetIdValue> = {
  definition: WidgetDefinition<TId>;
  getData: (snapshot: LiveDashboardSnapshot) => WidgetDataMap[TId];
  isEmpty: (snapshot: LiveDashboardSnapshot) => boolean;
};

/** Per-widget runtime state managed by dashboard context. */
export type WidgetState<TId extends WidgetIdValue = WidgetIdValue> = {
  id: TId;
  status: WidgetStatusValue;
  data: WidgetDataMap[TId] | null;
  error: DashboardServiceError | null;
  lastUpdatedAt: string | null;
  isRefreshing: boolean;
};

/** Widget registry interface. */
export type IWidgetRegistry = {
  register<TId extends WidgetIdValue>(definition: WidgetDefinition<TId>): void;
  get<TId extends WidgetIdValue>(id: TId): WidgetDefinition<TId> | undefined;
  getAll(): WidgetDefinition[];
  getByCategory(category: WidgetCategoryValue): WidgetDefinition[];
  has(id: WidgetIdValue): boolean;
};

/** Widget factory interface. */
export type IWidgetFactory = {
  create<TId extends WidgetIdValue>(id: TId): WidgetInstance<TId> | null;
  createAll(): WidgetInstance[];
  createByCategory(category: WidgetCategoryValue): WidgetInstance[];
};
