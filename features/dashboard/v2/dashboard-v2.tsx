import { HeroV2 } from "./components/hero-v2";
import { AnimatedStatisticsV2 } from "./components/animated-statistics-v2";
import { TodaysMissionV2 } from "./components/todays-mission-v2";
import { AICoachV2 } from "./components/ai-coach-v2";
import { WeeklyActivityChartV2 } from "./components/weekly-activity-chart-v2";
import { RecentActivityV2 } from "./components/recent-activity-v2";
import { DomainProgressV2 } from "./components/domain-progress-v2";
import { AchievementsV2 } from "./components/achievements-v2";
import { QuickActionsV2 } from "./components/quick-actions-v2";

export function DashboardV2() {
  return (
    <div className="relative mx-auto max-w-[1400px] space-y-8 pb-12 pt-1">
      <div
        className="pointer-events-none fixed inset-0 -z-10 opacity-40 dark:opacity-30"
        aria-hidden
      >
        <div className="absolute left-1/4 top-0 h-[500px] w-[500px] rounded-full bg-indigo-500/[0.07] blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 h-[400px] w-[400px] rounded-full bg-violet-500/[0.06] blur-[100px]" />
      </div>

      <HeroV2 />

      <AnimatedStatisticsV2 />

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="lg:col-span-5">
          <TodaysMissionV2 />
        </div>
        <div className="lg:col-span-7">
          <AICoachV2 />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-5">
        <div className="lg:col-span-7">
          <WeeklyActivityChartV2 />
        </div>
        <div className="lg:col-span-5">
          <RecentActivityV2 />
        </div>
      </div>

      <DomainProgressV2 />

      <AchievementsV2 />

      <QuickActionsV2 />
    </div>
  );
}
