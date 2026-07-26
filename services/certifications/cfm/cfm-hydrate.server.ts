import "server-only";

import { dashboardRepository } from "@/lib/repositories/dashboard/dashboard.repository";
import {
  invalidateCfmDashboardCache,
  setCfmDashboardCache,
} from "./cfm-cache";
import { loadCfmDashboardFallback } from "./cfm-fallback.server";

let hydratePromise: Promise<void> | null = null;

export async function hydrateCfmDashboard(): Promise<void> {
  if (hydratePromise) {
    await hydratePromise;
    return;
  }

  hydratePromise = (async () => {
    try {
      const [
        userProfile,
        dashboardStats,
        domains,
        topics,
        weakTopics,
        strongTopics,
        recentActivity,
        upcomingStudyPlan,
        achievements,
        flashcards,
        mistakes,
        mockExams,
        studyModules,
        analytics,
      ] = await Promise.all([
        dashboardRepository.getUserProfile(),
        dashboardRepository.getDashboardStats(),
        dashboardRepository.getDomains(),
        dashboardRepository.getTopics(),
        dashboardRepository.getWeakTopics(),
        dashboardRepository.getStrongTopics(),
        dashboardRepository.getRecentActivity(),
        dashboardRepository.getUpcomingStudyPlan(),
        dashboardRepository.getAchievements(),
        dashboardRepository.getFlashcards(),
        dashboardRepository.getMistakes(),
        dashboardRepository.getMockExams(),
        dashboardRepository.getStudyModules(),
        dashboardRepository.getAnalytics(),
      ]);

      setCfmDashboardCache({
        userProfile,
        dashboardStats,
        domains,
        topics,
        weakTopics,
        strongTopics,
        recentActivity,
        upcomingStudyPlan,
        achievements,
        flashcards,
        mistakes,
        mockExams,
        studyModules,
        analytics,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      const isDynamicServerError = message.includes("Dynamic server usage");
      const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";

      if (process.env.NODE_ENV === "production" && !isDynamicServerError && !isBuildPhase) {
        console.error("[CFM] Dashboard hydration failed in production:", error);
        throw error;
      }

      console.warn(
        "[CFM] Dashboard hydration skipped — database unavailable or not seeded:",
        message
      );
      loadCfmDashboardFallback();
    }
  })().finally(() => {
    hydratePromise = null;
  });

  await hydratePromise;
}

export { invalidateCfmDashboardCache };
