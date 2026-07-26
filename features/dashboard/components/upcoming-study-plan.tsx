import Link from "next/link";
import { Clock, CalendarDays } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { GlassCard } from "@/features/shared";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export function UpcomingStudyPlan() {
  const upcomingStudyPlan = cfmService.getUpcomingStudyPlan();

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">Upcoming Study Plan</h3>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={ROUTES.studyPlanner}>View All</Link>
        </Button>
      </div>
      <div className="space-y-3">
        {upcomingStudyPlan.map((item) => {
          const date = new Date(item.scheduledAt);
          const timeStr = date.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
          });
          const dateStr = date.toLocaleDateString("en-US", {
            weekday: "short",
            month: "short",
            day: "numeric",
          });

          return (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/5 p-3"
            >
              <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 text-center">
                <span className="text-[10px] font-medium uppercase text-muted-foreground">
                  {date.toLocaleDateString("en-US", { weekday: "short" })}
                </span>
                <span className="text-sm font-bold">{date.getDate()}</span>
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="outline" className="text-[10px]">
                    {item.topic}
                  </Badge>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {item.duration} min
                  </span>
                </div>
              </div>
              <span className="hidden shrink-0 text-xs text-muted-foreground sm:block">
                {dateStr} · {timeStr}
              </span>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
}
