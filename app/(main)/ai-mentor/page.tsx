import Link from "next/link";
import { Sparkles, Target, TrendingUp, Lightbulb } from "lucide-react";
import { PageHeader, GlassCard } from "@/features/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ROUTES } from "@/constants/routes";
import { cfmService } from "@/services/certifications/cfm";

const mentorInsights = [
  {
    icon: Target,
    title: "Focus Area",
    content:
      "Prioritize Internal Controls and Corporate Finance this week. These domains are 15+ points below your target mastery.",
  },
  {
    icon: TrendingUp,
    title: "Progress Update",
    content:
      "Your readiness score improved 5% this week. At this pace, you'll reach 85% readiness by mid-August.",
  },
  {
    icon: Lightbulb,
    title: "Study Tip",
    content:
      "Try interleaving practice: alternate between weak topics rather than studying one domain at a time for better retention.",
  },
];

export default function AiMentorPage() {
  const weakTopics = cfmService.getWeakTopics();
  const dashboardStats = cfmService.getDashboardStats();
  const userProfile = cfmService.getUserProfile();

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="AI Mentor"
        description="Personalized study guidance powered by your performance data."
      >
        <Button asChild>
          <Link href={ROUTES.studyPlanner}>
            <Sparkles className="h-4 w-4" />
            Generate New Plan
          </Link>
        </Button>
      </PageHeader>

      <GlassCard glow>
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary/20 to-violet-500/20">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="text-lg font-semibold">
              Weekly Mentor Briefing for {userProfile.name.split(" ")[0]}
            </h3>
            <p className="mt-1 text-muted-foreground">
              Based on {dashboardStats.questionsAnswered.toLocaleString()}{" "}
              questions answered and {dashboardStats.mockExamsCompleted} mock
              exams completed.
            </p>
          </div>
        </div>
      </GlassCard>

      <div className="grid gap-4 md:grid-cols-3">
        {mentorInsights.map((insight) => (
          <GlassCard key={insight.title}>
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <insight.icon className="h-5 w-5 text-primary" />
            </div>
            <h3 className="font-semibold">{insight.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {insight.content}
            </p>
          </GlassCard>
        ))}
      </div>

      <GlassCard>
        <h3 className="mb-4 font-semibold">Recommended Focus Topics</h3>
        <div className="space-y-4">
          {weakTopics.slice(0, 3).map((topic, i) => (
            <div key={topic.id} className="flex items-center gap-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-sm font-bold text-primary">
                {i + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-medium">{topic.name}</span>
                  <Badge variant="danger">{topic.mastery}%</Badge>
                </div>
                <Progress value={topic.mastery} className="mt-1.5 h-1.5" />
              </div>
              <Button variant="glass" size="sm" asChild>
                <Link href={ROUTES.study}>Study Now</Link>
              </Button>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}
