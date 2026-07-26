import { Flame } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { GlassCard } from "@/features/shared";

export function StudyStreak() {
  const { studyStreak, longestStreak } = cfmService.getDashboardStats();

  return (
    <GlassCard className="flex flex-col items-center justify-center text-center">
      <h3 className="mb-4 self-start font-semibold">Study Streak</h3>
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500/20 to-red-500/20">
        <Flame className="h-10 w-10 text-orange-500" />
      </div>
      <p className="mt-4 text-4xl font-bold">{studyStreak}</p>
      <p className="text-sm text-muted-foreground">days in a row</p>
      <p className="mt-3 text-xs text-muted-foreground">
        Personal best: {longestStreak} days
      </p>
    </GlassCard>
  );
}
