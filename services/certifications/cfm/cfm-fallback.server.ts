import "server-only";

import * as cfmMock from "@/data/mock/cfm";
import { setCfmDashboardCache } from "./cfm-cache";

/** Loads static CFM demo data when PostgreSQL is unavailable (e.g. CI build). */
export function loadCfmDashboardFallback(): void {
  setCfmDashboardCache({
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
  });
}
