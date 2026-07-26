"use client";

import { Loader2, RefreshCw } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { DashboardProvider } from "./context/dashboard-context";
import { useDashboard } from "./hooks/use-dashboard";
import { HeroWidget } from "./components/widgets/hero-widget";
import {
  TodaysMissionWidget,
  TodaysFlashcardsWidget,
  TodaysQuestionsWidget,
  TodaysReviewsWidget,
} from "./components/widgets/mission-widgets";
import {
  StudyProgressWidget,
  WeakAreasWidget,
  StrongAreasWidget,
  KnowledgeMapWidget,
  UpcomingMockExamsWidget,
} from "./components/widgets/progress-widgets";
import {
  AICoachWidget,
  RecommendedResourcesWidget,
  RecommendedVideosWidget,
  RecommendedCommunityWidget,
  LatestUploadsWidget,
  OfficialUpdatesWidget,
  NotificationsWidget,
} from "./components/widgets/recommendation-widgets";
import {
  MetricsGrid,
  InsightsGrid,
  WeeklyProgressWidget,
  MonthlyProgressWidget,
} from "./components/widgets/metric-widgets";
import {
  RecentActivityWidget,
  AchievementsWidget,
  StudyCalendarWidget,
  QuickActionsWidget,
  ContinueLearningWidget,
  ResumeMockExamWidget,
  ReviewWeakAreasWidget,
  AITutorWidget,
  UploadResourceWidget,
} from "./components/widgets/activity-widgets";

function DashboardContent() {
  const t = useTranslations("dashboard");
  const tc = useTranslations("common");
  const { isLoading, isRefreshing, error, refresh } = useDashboard();

  if (isLoading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-400" />
        <p className="text-sm text-muted-foreground">{t("loadingDashboard")}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <p className="text-sm text-destructive">{error.message}</p>
        <Button onClick={() => void refresh()} variant="outline">
          <RefreshCw className="me-2 h-4 w-4" />
          {tc("retry")}
        </Button>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-[1400px] space-y-8 pb-12 pt-1">
      <div className="pointer-events-none fixed inset-0 -z-10 opacity-40 dark:opacity-30" aria-hidden>
        <div className="absolute left-1/4 top-0 h-[500px] w-[500px] rounded-full bg-indigo-500/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[400px] w-[400px] rounded-full bg-violet-500/[0.06] blur-[100px]" />
      </div>

      {isRefreshing && (
        <div className="fixed right-6 top-20 z-50 flex items-center gap-2 rounded-full border border-white/10 bg-background/80 px-3 py-1.5 text-xs backdrop-blur-sm">
          <Loader2 className="h-3 w-3 animate-spin" />
          Updating...
        </div>
      )}

      <HeroWidget />

      <MetricsGrid />

      <InsightsGrid />

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="lg:col-span-5">
          <TodaysMissionWidget />
        </div>
        <div className="lg:col-span-7">
          <AICoachWidget />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        <TodaysFlashcardsWidget />
        <TodaysQuestionsWidget />
        <TodaysReviewsWidget />
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="lg:col-span-7">
          <WeeklyProgressWidget />
        </div>
        <div className="lg:col-span-5">
          <RecentActivityWidget />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="lg:col-span-6">
          <MonthlyProgressWidget />
        </div>
        <div className="lg:col-span-6">
          <StudyCalendarWidget />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
        <StudyProgressWidget />
        <UpcomingMockExamsWidget />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
        <WeakAreasWidget />
        <StrongAreasWidget />
      </div>

      <KnowledgeMapWidget />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
        <RecommendedResourcesWidget />
        <RecommendedVideosWidget />
        <RecommendedCommunityWidget />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:gap-5">
        <LatestUploadsWidget />
        <OfficialUpdatesWidget />
      </div>

      <NotificationsWidget />

      <AchievementsWidget />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 lg:gap-5">
        <ContinueLearningWidget />
        <ResumeMockExamWidget />
        <ReviewWeakAreasWidget />
        <AITutorWidget />
        <UploadResourceWidget />
      </div>

      <QuickActionsWidget />
    </div>
  );
}

export function LiveDashboard() {
  return (
    <DashboardProvider liveUpdateIntervalMs={60000}>
      <DashboardContent />
    </DashboardProvider>
  );
}
