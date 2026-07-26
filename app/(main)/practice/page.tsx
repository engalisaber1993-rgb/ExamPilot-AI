import Link from "next/link";
import { PenLine, Filter, Shuffle } from "lucide-react";
import { PageHeader, GlassCard } from "@/features/shared";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { cfmService } from "@/services/certifications/cfm";

export default function PracticePage() {
  const topics = cfmService.getTopics();
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Practice"
        description="Topic-based question drills to reinforce your CFM knowledge."
      >
        <Button variant="outline" size="sm">
          <Filter className="h-4 w-4" />
          Filter Topics
        </Button>
        <Button size="sm">
          <Shuffle className="h-4 w-4" />
          Random Mix
        </Button>
      </PageHeader>

      <GlassCard className="flex flex-col items-center gap-4 py-12 text-center sm:flex-row sm:text-left">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <PenLine className="h-8 w-8 text-primary" />
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold">Daily Practice Challenge</h3>
          <p className="text-muted-foreground">
            Complete 25 questions across your weakest topics. Streak bonus: +2x XP
          </p>
        </div>
        <Button size="lg" asChild>
          <Link href={ROUTES.practice}>Start Challenge</Link>
        </Button>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-2">
        {topics.map((topic) => (
          <GlassCard key={topic.id} className="flex items-center gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h3 className="truncate font-medium">{topic.name}</h3>
                <Badge
                  variant={
                    topic.mastery >= 80
                      ? "success"
                      : topic.mastery >= 60
                        ? "warning"
                        : "danger"
                  }
                >
                  {topic.mastery}%
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{topic.domain}</p>
              <Progress value={topic.mastery} className="mt-2 h-1.5" />
              <p className="mt-1 text-xs text-muted-foreground">
                {topic.questionsAnswered}/{topic.totalQuestions} questions
              </p>
            </div>
            <Button variant="glass" size="sm">
              Practice
            </Button>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
