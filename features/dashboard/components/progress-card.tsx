import { cfmService } from "@/services/certifications/cfm";
import { GlassCard } from "@/features/shared";
import { Progress } from "@/components/ui/progress";

export function ProgressCard() {
  const { overallProgress, questionsAnswered, totalStudyHours, mockExamsCompleted } =
    cfmService.getDashboardStats();

  return (
    <GlassCard>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold">Overall Progress</h3>
          <span className="text-2xl font-bold text-primary">{overallProgress}%</span>
        </div>
        <Progress value={overallProgress} className="h-3" />
        <div className="grid grid-cols-3 gap-4 pt-2">
          <div>
            <p className="text-2xl font-bold">{questionsAnswered.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground">Questions</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{totalStudyHours}h</p>
            <p className="text-xs text-muted-foreground">Study Time</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{mockExamsCompleted}</p>
            <p className="text-xs text-muted-foreground">Mock Exams</p>
          </div>
        </div>
      </div>
    </GlassCard>
  );
}
