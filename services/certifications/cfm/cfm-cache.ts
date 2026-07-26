/**
 * CFM dashboard sync cache — safe for client and server bundles.
 */

import * as cfmMock from "@/data/mock/cfm";
import type {
  Achievement,
  Activity,
  AnalyticsData,
  DashboardStats,
  Flashcard,
  MockExam,
  Mistake,
  StudyModule,
  StudyPlanItem,
  Topic,
  UserProfile,
} from "@/types";

export type DashboardCache = {
  userProfile: UserProfile;
  dashboardStats: DashboardStats;
  domains: string[];
  topics: Topic[];
  weakTopics: Topic[];
  strongTopics: Topic[];
  recentActivity: Activity[];
  upcomingStudyPlan: StudyPlanItem[];
  achievements: Achievement[];
  flashcards: Flashcard[];
  mistakes: Mistake[];
  mockExams: MockExam[];
  studyModules: StudyModule[];
  analytics: AnalyticsData;
};

const defaultCache: DashboardCache = {
  userProfile: cfmMock.userProfile,
  dashboardStats: cfmMock.dashboardStats,
  domains: cfmMock.cfmDomains,
  topics: cfmMock.topics,
  weakTopics: cfmMock.weakTopics,
  strongTopics: cfmMock.strongTopics,
  recentActivity: cfmMock.recentActivity,
  upcomingStudyPlan: cfmMock.upcomingStudyPlan,
  achievements: cfmMock.achievements,
  flashcards: cfmMock.flashcards,
  mistakes: cfmMock.mistakes,
  mockExams: cfmMock.mockExams,
  studyModules: cfmMock.studyModules,
  analytics: cfmMock.analyticsData,
};

let cache: DashboardCache | null = null;

export function getCfmDashboardCache(): DashboardCache {
  return cache ?? defaultCache;
}

export function setCfmDashboardCache(next: DashboardCache): void {
  cache = next;
}

export function invalidateCfmDashboardCache(): void {
  cache = null;
}

export const cfmDashboardReaders = {
  getUserProfile(): UserProfile {
    return getCfmDashboardCache().userProfile;
  },
  getDashboardStats(): DashboardStats {
    return getCfmDashboardCache().dashboardStats;
  },
  getDomains(): string[] {
    return getCfmDashboardCache().domains;
  },
  getTopics(): Topic[] {
    return getCfmDashboardCache().topics;
  },
  getWeakTopics(): Topic[] {
    return getCfmDashboardCache().weakTopics;
  },
  getStrongTopics(): Topic[] {
    return getCfmDashboardCache().strongTopics;
  },
  getRecentActivity(): Activity[] {
    return getCfmDashboardCache().recentActivity;
  },
  getUpcomingStudyPlan(): StudyPlanItem[] {
    return getCfmDashboardCache().upcomingStudyPlan;
  },
  getAchievements(): Achievement[] {
    return getCfmDashboardCache().achievements;
  },
  getFlashcards(): Flashcard[] {
    return getCfmDashboardCache().flashcards;
  },
  getMistakes(): Mistake[] {
    return getCfmDashboardCache().mistakes;
  },
  getMockExams(): MockExam[] {
    return getCfmDashboardCache().mockExams;
  },
  getStudyModules(): StudyModule[] {
    return getCfmDashboardCache().studyModules;
  },
  getAnalytics(): AnalyticsData {
    return getCfmDashboardCache().analytics;
  },
} as const;
