import { Trophy, Lock } from "lucide-react";
import { PageHeader, GlassCard } from "@/features/shared";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cfmService } from "@/services/certifications/cfm";

export default function AchievementsPage() {
  const achievements = cfmService.getAchievements();
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Achievements"
        description="Track your milestones and certification journey badges."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard className="text-center">
          <p className="text-3xl font-bold text-primary">{unlocked.length}</p>
          <p className="text-sm text-muted-foreground">Unlocked</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold">{locked.length}</p>
          <p className="text-sm text-muted-foreground">In Progress</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold">
            {Math.round((unlocked.length / achievements.length) * 100)}%
          </p>
          <p className="text-sm text-muted-foreground">Completion</p>
        </GlassCard>
      </div>

      <div>
        <h3 className="mb-4 flex items-center gap-2 font-semibold">
          <Trophy className="h-4 w-4 text-amber-500" />
          Unlocked Badges
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {unlocked.map((achievement) => (
            <GlassCard key={achievement.id} glow>
              <div className="flex items-start gap-4">
                <span className="text-3xl">{achievement.icon}</span>
                <div>
                  <h4 className="font-semibold">{achievement.title}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {achievement.description}
                  </p>
                  <Badge variant="success" className="mt-2">
                    Unlocked {achievement.unlockedAt}
                  </Badge>
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-4 flex items-center gap-2 font-semibold">
          <Lock className="h-4 w-4 text-muted-foreground" />
          In Progress
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {locked.map((achievement) => (
            <GlassCard key={achievement.id} className="opacity-80">
              <div className="flex items-start gap-4">
                <span className="text-3xl grayscale">{achievement.icon}</span>
                <div className="flex-1">
                  <h4 className="font-semibold">{achievement.title}</h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {achievement.description}
                  </p>
                  {achievement.progress !== undefined && (
                    <div className="mt-3 space-y-1">
                      <Progress value={achievement.progress} className="h-1.5" />
                      <p className="text-xs text-muted-foreground">
                        {achievement.progress}% complete
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}
