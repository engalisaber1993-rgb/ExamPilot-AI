import { TrendingUp } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { GlassCard } from "@/features/shared";
import { Badge } from "@/components/ui/badge";

export function ReadinessScore() {
  const { readinessScore, readinessTrend } = cfmService.getDashboardStats();

  const circumference = 2 * Math.PI * 45;
  const strokeDashoffset = circumference - (readinessScore / 100) * circumference;

  return (
    <GlassCard className="flex flex-col items-center justify-center text-center">
      <h3 className="mb-4 self-start font-semibold">Readiness Score</h3>
      <div className="relative">
        <svg width="120" height="120" className="-rotate-90">
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            className="text-muted/30"
          />
          <circle
            cx="60"
            cy="60"
            r="45"
            fill="none"
            stroke="currentColor"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="text-primary transition-all duration-1000"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold">{readinessScore}</span>
          <span className="text-xs text-muted-foreground">/ 100</span>
        </div>
      </div>
      <Badge variant="success" className="mt-4 gap-1">
        <TrendingUp className="h-3 w-3" />+{readinessTrend}% this week
      </Badge>
      <p className="mt-2 text-xs text-muted-foreground">
        Target: 85+ for exam readiness
      </p>
    </GlassCard>
  );
}
