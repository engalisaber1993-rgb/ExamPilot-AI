import { BarChart3, TrendingUp } from "lucide-react";
import { PageHeader, GlassCard } from "@/features/shared";
import { Progress } from "@/components/ui/progress";
import { cfmService } from "@/services/certifications/cfm";

export default function AnalyticsPage() {
  const analyticsData = cfmService.getAnalytics();
  const dashboardStats = cfmService.getDashboardStats();
  const maxScore = Math.max(...analyticsData.weeklyScores.map((w) => w.score));
  const maxHours = Math.max(
    ...analyticsData.studyTimeByDay.map((d) => d.hours)
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Analytics"
        description="Track your performance trends and study patterns."
      />

      <div className="grid gap-4 sm:grid-cols-4">
        <GlassCard className="text-center">
          <p className="text-3xl font-bold">{dashboardStats.readinessScore}%</p>
          <p className="text-sm text-muted-foreground">Readiness</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold">{dashboardStats.questionsAnswered}</p>
          <p className="text-sm text-muted-foreground">Questions</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold">{dashboardStats.totalStudyHours}h</p>
          <p className="text-sm text-muted-foreground">Total Hours</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold flex items-center justify-center gap-1">
            <TrendingUp className="h-6 w-6 text-emerald-500" />
            +{dashboardStats.readinessTrend}%
          </p>
          <p className="text-sm text-muted-foreground">Weekly Trend</p>
        </GlassCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassCard>
          <div className="mb-6 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            <h3 className="font-semibold">Weekly Mock Exam Scores</h3>
          </div>
          <div className="flex items-end justify-between gap-2 h-48">
            {analyticsData.weeklyScores.map((week) => (
              <div
                key={week.week}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <span className="text-xs font-medium">{week.score}%</span>
                <div
                  className="w-full rounded-t-md bg-primary/80 transition-all"
                  style={{ height: `${(week.score / maxScore) * 100}%` }}
                />
                <span className="text-[10px] text-muted-foreground">
                  {week.week}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="mb-6 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-primary" />
            <h3 className="font-semibold">Study Time This Week</h3>
          </div>
          <div className="flex items-end justify-between gap-2 h-48">
            {analyticsData.studyTimeByDay.map((day) => (
              <div
                key={day.day}
                className="flex flex-1 flex-col items-center gap-2"
              >
                <span className="text-xs font-medium">{day.hours}h</span>
                <div
                  className="w-full rounded-t-md bg-violet-500/80"
                  style={{ height: `${(day.hours / maxHours) * 100}%` }}
                />
                <span className="text-[10px] text-muted-foreground">
                  {day.day}
                </span>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>

      <GlassCard>
        <h3 className="mb-4 font-semibold">Domain Mastery Breakdown</h3>
        <div className="space-y-4">
          {analyticsData.domainMastery.map((item) => (
            <div key={item.domain} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span>{item.domain}</span>
                <span className="font-medium">{item.mastery}%</span>
              </div>
              <Progress value={item.mastery} className="h-2" />
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
