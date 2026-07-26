import { CalendarDays, Clock, Plus } from "lucide-react";
import { PageHeader, GlassCard, ExamCountdown } from "@/features/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cfmService } from "@/services/certifications/cfm";

export default function StudyPlannerPage() {
  const upcomingStudyPlan = cfmService.getUpcomingStudyPlan();
  const dashboardStats = cfmService.getDashboardStats();
  const userProfile = cfmService.getUserProfile();
  const weeklyProgress = Math.round(
    (dashboardStats.weeklyCompletedHours / dashboardStats.weeklyGoalHours) * 100
  );

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Study Planner"
        description="Plan and schedule your CFM exam preparation."
      >
        <Button>
          <Plus className="h-4 w-4" />
          Add Session
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassCard className="lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="h-4 w-4 text-primary" />
            <h3 className="font-semibold">Upcoming Sessions</h3>
          </div>
          <div className="space-y-3">
            {upcomingStudyPlan.map((item) => {
              const date = new Date(item.scheduledAt);
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-4 rounded-lg border border-white/10 bg-white/5 p-4"
                >
                  <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-primary/10">
                    <span className="text-[10px] uppercase text-muted-foreground">
                      {date.toLocaleDateString("en-US", { month: "short" })}
                    </span>
                    <span className="text-xl font-bold">{date.getDate()}</span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-medium">{item.title}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <Badge variant="outline">{item.topic}</Badge>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {item.duration} min
                      </span>
                    </div>
                  </div>
                  <Button variant="glass" size="sm">
                    Start
                  </Button>
                </div>
              );
            })}
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard>
            <h3 className="mb-3 font-semibold">Weekly Goal</h3>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold">
                {dashboardStats.weeklyCompletedHours}
              </span>
              <span className="text-muted-foreground">
                / {dashboardStats.weeklyGoalHours}h
              </span>
            </div>
            <Progress value={weeklyProgress} className="mt-3 h-2" />
            <p className="mt-2 text-xs text-muted-foreground">
              {weeklyProgress}% of weekly goal completed
            </p>
          </GlassCard>

          <GlassCard>
            <h3 className="mb-3 font-semibold">Exam Countdown</h3>
            <p className="text-3xl font-bold text-primary">
              <ExamCountdown examDate={userProfile.examDate} /> days
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              Until {userProfile.certification} exam
            </p>
            <p className="mt-3 text-xs text-muted-foreground">
              Exam date:{" "}
              {new Date(userProfile.examDate).toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}
