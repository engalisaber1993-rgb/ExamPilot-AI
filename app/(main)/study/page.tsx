import Link from "next/link";
import { BookOpen, Clock, CheckCircle2 } from "lucide-react";
import { PageHeader, GlassCard } from "@/features/shared";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";
import { cfmService } from "@/services/certifications/cfm";

export default function StudyPage() {
  const studyModules = cfmService.getStudyModules();
  const cfmDomains = cfmService.getDomains();
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Study"
        description="Structured learning modules for all 8 CFM certification domains."
      />

      <div className="flex flex-wrap gap-2">
        {cfmDomains.map((domain) => (
          <Badge key={domain} variant="outline">
            {domain}
          </Badge>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {studyModules.map((module) => {
          const progress = Math.round(
            (module.completedLessons / module.lessons) * 100
          );
          return (
            <GlassCard key={module.id} className="flex flex-col">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <BookOpen className="h-5 w-5 text-primary" />
                </div>
                <Badge variant={progress === 100 ? "success" : "secondary"}>
                  {progress === 100 ? "Complete" : `${progress}%`}
                </Badge>
              </div>
              <h3 className="font-semibold">{module.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {module.domain}
              </p>
              <div className="mt-4 space-y-2">
                <Progress value={progress} className="h-2" />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3" />
                    {module.completedLessons}/{module.lessons} lessons
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {module.duration}
                  </span>
                </div>
              </div>
              <Button className="mt-4 w-full" variant="glass" asChild>
                <Link href={ROUTES.studyPlanner}>Continue Module</Link>
              </Button>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}
