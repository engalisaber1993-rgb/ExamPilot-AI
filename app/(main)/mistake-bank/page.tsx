import { AlertCircle, RotateCcw } from "lucide-react";
import { PageHeader, GlassCard } from "@/features/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cfmService } from "@/services/certifications/cfm";

export default function MistakeBankPage() {
  const mistakes = cfmService.getMistakes();
  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Mistake Bank"
        description="Review and learn from questions you've answered incorrectly."
      >
        <Button>
          <RotateCcw className="h-4 w-4" />
          Review All ({mistakes.length})
        </Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-3">
        <GlassCard className="text-center">
          <p className="text-3xl font-bold text-red-500">{mistakes.length}</p>
          <p className="text-sm text-muted-foreground">Total Mistakes</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold">2</p>
          <p className="text-sm text-muted-foreground">Reviewed Today</p>
        </GlassCard>
        <GlassCard className="text-center">
          <p className="text-3xl font-bold text-emerald-500">67%</p>
          <p className="text-sm text-muted-foreground">Fix Rate</p>
        </GlassCard>
      </div>

      <div className="space-y-4">
        {mistakes.map((mistake) => (
          <GlassCard key={mistake.id}>
            <div className="mb-3 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-red-500/10">
                  <AlertCircle className="h-4 w-4 text-red-500" />
                </div>
                <div>
                  <Badge variant="outline" className="mb-2">
                    {mistake.topic}
                  </Badge>
                  <p className="font-medium">{mistake.question}</p>
                </div>
              </div>
              <span className="shrink-0 text-xs text-muted-foreground">
                {mistake.date}
              </span>
            </div>
            <div className="ml-12 space-y-2 rounded-lg border border-white/10 bg-white/5 p-4 text-sm">
              <div>
                <span className="text-red-500">Your answer: </span>
                {mistake.yourAnswer}
              </div>
              <div>
                <span className="text-emerald-500">Correct: </span>
                {mistake.correctAnswer}
              </div>
              <p className="pt-2 text-muted-foreground">{mistake.explanation}</p>
            </div>
            <div className="ml-12 mt-3">
              <Button variant="glass" size="sm">
                Practice Similar
              </Button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
