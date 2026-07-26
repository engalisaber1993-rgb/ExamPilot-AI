import Link from "next/link";
import { ClipboardList, Clock, BarChart3, Play } from "lucide-react";
import { PageHeader, GlassCard } from "@/features/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { cfmService } from "@/services/certifications/cfm";

const difficultyColors = {
  standard: "secondary" as const,
  challenging: "warning" as const,
  adaptive: "default" as const,
};

export default function MockExamsPage() {
  const mockExams = cfmService.getMockExams();
  const dashboardStats = cfmService.getDashboardStats();

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Mock Exams"
        description="Full-length CFM exam simulations with timed conditions."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard className="text-center">
          <p className="text-3xl font-bold">{dashboardStats.mockExamsCompleted}</p>
          <p className="text-sm text-muted-foreground">Exams Completed</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold">74%</p>
          <p className="text-sm text-muted-foreground">Best Score</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold">~3h</p>
          <p className="text-sm text-muted-foreground">Avg. Duration</p>
        </GlassCard>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {mockExams.map((exam) => (
          <GlassCard key={exam.id}>
            <div className="flex items-start justify-between">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-500/10">
                <ClipboardList className="h-6 w-6 text-violet-500" />
              </div>
              <Badge variant={difficultyColors[exam.difficulty]}>
                {exam.difficulty}
              </Badge>
            </div>
            <h3 className="mt-4 font-semibold">{exam.title}</h3>
            <div className="mt-2 flex flex-wrap gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <ClipboardList className="h-3.5 w-3.5" />
                {exam.questions} questions
              </span>
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {exam.duration} min
              </span>
              {exam.bestScore !== undefined && (
                <span className="flex items-center gap-1">
                  <BarChart3 className="h-3.5 w-3.5" />
                  Best: {exam.bestScore}%
                </span>
              )}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <Button className="flex-1" asChild>
                <Link href={ROUTES.practice}>
                  <Play className="h-4 w-4" />
                  {exam.attempts > 0 ? "Retake Exam" : "Start Exam"}
                </Link>
              </Button>
              {exam.attempts > 0 && (
                <Badge variant="outline">{exam.attempts} attempts</Badge>
              )}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
