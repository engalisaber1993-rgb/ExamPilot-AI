import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { GlassCard } from "@/features/shared";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";

export function StrongTopics() {
  const strongTopics = cfmService.getStrongTopics();

  return (
    <GlassCard>
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <h3 className="font-semibold">Strong Topics</h3>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={ROUTES.analytics}>Details</Link>
        </Button>
      </div>
      <div className="space-y-4">
        {strongTopics.slice(0, 4).map((topic) => (
          <div key={topic.id} className="space-y-1.5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium">{topic.name}</span>
              <span className="text-emerald-600 dark:text-emerald-400">
                {topic.mastery}%
              </span>
            </div>
            <Progress
              value={topic.mastery}
              indicatorClassName="bg-emerald-500"
              className="h-1.5"
            />
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
