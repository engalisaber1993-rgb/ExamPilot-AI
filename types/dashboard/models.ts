/**
 * Enterprise Live Dashboard — domain models and widget data payloads.
 */

import type { TrendDirectionValue, RiskLevelValue } from "./enums";

/** Hero section data. */
export type HeroWidgetData = {
  userName: string;
  firstName: string;
  certification: string;
  examDate: string;
  daysUntilExam: number;
  overallProgress: number;
  studyStreak: number;
  longestStreak: number;
  readinessScore: number;
  readinessTrend: number;
  passProbability: number;
};

/** Today's mission data. */
export type MissionTaskItem = {
  id: string;
  title: string;
  topic: string;
  duration: number;
  scheduledAt: string;
  completed: boolean;
  type: string;
};

export type TodaysMissionWidgetData = {
  tasks: MissionTaskItem[];
  completedCount: number;
  totalCount: number;
  progress: number;
  lessonCount: number;
  practiceQuestions: number;
  totalMinutes: number;
  xpEarned: number;
};

/** Study progress overview. */
export type StudyProgressWidgetData = {
  overallProgress: number;
  domainsCompleted: number;
  totalDomains: number;
  lessonsCompleted: number;
  totalLessons: number;
  questionsAnswered: number;
  trend: TrendDirectionValue;
};

/** Flashcard schedule item. */
export type FlashcardItem = {
  id: string;
  front: string;
  back: string;
  topic: string;
  domain: string;
  dueAt: string;
  mastered: boolean;
};

export type TodaysFlashcardsWidgetData = {
  cards: FlashcardItem[];
  dueCount: number;
  masteredCount: number;
  totalCount: number;
};

/** Question schedule item. */
export type QuestionItem = {
  id: string;
  title: string;
  topic: string;
  domain: string;
  difficulty: string;
  scheduledAt: string;
  completed: boolean;
};

export type TodaysQuestionsWidgetData = {
  questions: QuestionItem[];
  completedCount: number;
  totalCount: number;
  accuracy: number;
};

/** Review schedule item. */
export type ReviewItem = {
  id: string;
  title: string;
  topic: string;
  domain: string;
  scheduledAt: string;
  priority: string;
  completed: boolean;
};

export type TodaysReviewsWidgetData = {
  reviews: ReviewItem[];
  completedCount: number;
  totalCount: number;
};

/** Mock exam item. */
export type MockExamItem = {
  id: string;
  title: string;
  scheduledAt: string;
  duration: number;
  questionCount: number;
  difficulty: string;
  status: "scheduled" | "in_progress" | "completed";
  score?: number;
  resumeSessionId?: string;
};

export type UpcomingMockExamsWidgetData = {
  exams: MockExamItem[];
  nextExam?: MockExamItem;
  inProgressExam?: MockExamItem;
};

/** Topic area signal. */
export type AreaItem = {
  id: string;
  name: string;
  domain: string;
  mastery: number;
  trend: TrendDirectionValue;
};

export type WeakAreasWidgetData = {
  areas: AreaItem[];
};

export type StrongAreasWidgetData = {
  areas: AreaItem[];
};

/** Knowledge map domain node. */
export type KnowledgeDomainNode = {
  id: string;
  name: string;
  mastery: number;
  topicCount: number;
  completedTopics: number;
};

export type KnowledgeMapWidgetData = {
  domains: KnowledgeDomainNode[];
  overallMastery: number;
};

/** AI coach recommendation. */
export type CoachRecommendation = {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: "critical" | "high" | "medium" | "low";
  actionLabel?: string;
  actionRoute?: string;
};

export type AICoachWidgetData = {
  recommendations: CoachRecommendation[];
  insight: string;
  focusArea?: string;
};

/** Calendar day entry. */
export type CalendarDayEntry = {
  date: string;
  taskCount: number;
  completedCount: number;
  studyMinutes: number;
  hasMockExam: boolean;
};

export type StudyCalendarWidgetData = {
  days: CalendarDayEntry[];
  currentMonth: string;
  totalScheduledTasks: number;
};

/** Activity feed item. */
export type ActivityItem = {
  id: string;
  type: string;
  title: string;
  description: string;
  timestamp: string;
  xpEarned?: number;
};

export type RecentActivityWidgetData = {
  activities: ActivityItem[];
};

/** Achievement item. */
export type AchievementItem = {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt?: string;
  progress?: number;
  maxProgress?: number;
  unlocked: boolean;
};

export type AchievementsWidgetData = {
  achievements: AchievementItem[];
  unlockedCount: number;
  totalCount: number;
};

/** Metric widgets share a common shape. */
export type MetricWidgetData = {
  value: number;
  label: string;
  unit?: string;
  trend?: TrendDirectionValue;
  trendValue?: number;
  maxValue?: number;
};

export type XPWidgetData = MetricWidgetData & { level: number; xpToNextLevel: number };
export type LevelWidgetData = MetricWidgetData & { levelName: string };
export type StudyStreakWidgetData = MetricWidgetData & { longestStreak: number };
export type WeeklyProgressWidgetData = {
  days: { date: string; minutes: number; tasksCompleted: number }[];
  totalMinutes: number;
  goalMinutes: number;
  progress: number;
};
export type MonthlyProgressWidgetData = {
  weeks: { week: number; minutes: number; tasksCompleted: number }[];
  totalMinutes: number;
  goalMinutes: number;
  progress: number;
};
export type StudyTimeWidgetData = MetricWidgetData & { weeklyMinutes: number; dailyAverage: number };
export type AccuracyWidgetData = MetricWidgetData & { totalAttempts: number; correctCount: number };
export type PredictedExamScoreWidgetData = MetricWidgetData & { confidence: string };
export type ReadinessScoreWidgetData = MetricWidgetData & { targetScore: number; onTrack: boolean };
export type BurnoutRiskWidgetData = { level: RiskLevelValue; score: number; factors: string[] };
export type FocusScoreWidgetData = MetricWidgetData;
export type LearningVelocityWidgetData = MetricWidgetData & { topicsPerWeek: number };

/** Resource recommendation. */
export type ResourceItem = {
  id: string;
  title: string;
  type: string;
  description: string;
  url?: string;
  topic?: string;
  duration?: number;
};

export type RecommendedResourcesWidgetData = { resources: ResourceItem[] };
export type RecommendedVideosWidgetData = { videos: ResourceItem[] };

/** Community post. */
export type CommunityPostItem = {
  id: string;
  title: string;
  author: string;
  excerpt: string;
  likes: number;
  replies: number;
  postedAt: string;
};

export type RecommendedCommunityWidgetData = { posts: CommunityPostItem[] };

/** Upload item. */
export type UploadItem = {
  id: string;
  filename: string;
  status: string;
  uploadedAt: string;
  type: string;
  sizeBytes: number;
};

export type LatestUploadsWidgetData = { uploads: UploadItem[] };

/** Official update. */
export type OfficialUpdateItem = {
  id: string;
  title: string;
  summary: string;
  publishedAt: string;
  category: string;
};

export type OfficialUpdatesWidgetData = { updates: OfficialUpdateItem[] };

/** Notification item. */
export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  createdAt: string;
};

export type NotificationsWidgetData = {
  notifications: NotificationItem[];
  unreadCount: number;
};

/** Quick action item. */
export type QuickActionItem = {
  id: string;
  label: string;
  description: string;
  route: string;
  icon: string;
  priority: number;
};

export type QuickActionsWidgetData = { actions: QuickActionItem[] };
export type ContinueLearningWidgetData = { moduleId?: string; moduleTitle?: string; progress: number; route: string };
export type ResumeMockExamWidgetData = { exam?: MockExamItem; hasActive: boolean };
export type ReviewWeakAreasWidgetData = { topArea?: AreaItem; totalWeakAreas: number; route: string };
export type AITutorWidgetData = { sessionAvailable: boolean; nextTopic?: string; route: string };
export type UploadResourceWidgetData = { recentUploadCount: number; route: string };

/** Complete live dashboard snapshot aggregating all widget data. */
export type LiveDashboardSnapshot = {
  userId: string;
  certificationId: string;
  hero: HeroWidgetData;
  todaysMission: TodaysMissionWidgetData;
  studyProgress: StudyProgressWidgetData;
  todaysFlashcards: TodaysFlashcardsWidgetData;
  todaysQuestions: TodaysQuestionsWidgetData;
  todaysReviews: TodaysReviewsWidgetData;
  upcomingMockExams: UpcomingMockExamsWidgetData;
  weakAreas: WeakAreasWidgetData;
  strongAreas: StrongAreasWidgetData;
  knowledgeMap: KnowledgeMapWidgetData;
  aiCoach: AICoachWidgetData;
  studyCalendar: StudyCalendarWidgetData;
  recentActivity: RecentActivityWidgetData;
  achievements: AchievementsWidgetData;
  xp: XPWidgetData;
  level: LevelWidgetData;
  studyStreak: StudyStreakWidgetData;
  weeklyProgress: WeeklyProgressWidgetData;
  monthlyProgress: MonthlyProgressWidgetData;
  studyTime: StudyTimeWidgetData;
  accuracy: AccuracyWidgetData;
  predictedExamScore: PredictedExamScoreWidgetData;
  readinessScore: ReadinessScoreWidgetData;
  burnoutRisk: BurnoutRiskWidgetData;
  focusScore: FocusScoreWidgetData;
  learningVelocity: LearningVelocityWidgetData;
  recommendedResources: RecommendedResourcesWidgetData;
  recommendedVideos: RecommendedVideosWidgetData;
  recommendedCommunity: RecommendedCommunityWidgetData;
  latestUploads: LatestUploadsWidgetData;
  officialUpdates: OfficialUpdatesWidgetData;
  notifications: NotificationsWidgetData;
  quickActions: QuickActionsWidgetData;
  continueLearning: ContinueLearningWidgetData;
  resumeMockExam: ResumeMockExamWidgetData;
  reviewWeakAreas: ReviewWeakAreasWidgetData;
  aiTutor: AITutorWidgetData;
  uploadResource: UploadResourceWidgetData;
  generatedAt: string;
};
