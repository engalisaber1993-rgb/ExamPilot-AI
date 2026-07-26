import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { GlassCard } from "@/features/shared";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export function WeakTopics() {
  const weakTopics = cfmService.getWeakTopics();

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-4 w-4 text-amber-500" />
          <h3 className="font-semibold">Weak Topics</h3>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={ROUTES.practice}>Review</Link>
        </Button>
      </div>
      <div className="space-y-4">
        {weakTopics.slice(0, 4).map((topic) => (
          <div key={topic.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{topic.name}</span>
              <span className="text-muted-foreground">{topic.mastery}%</span>
            </div>
            <Progress
              value={topic.mastery}
              indicatorClassName="bg-amber-500"
              className="h-1.5"
            />
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
