import { Map } from "lucide-react";
import { PageHeader, GlassCard } from "@/features/shared";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cfmService } from "@/services/certifications/cfm";

function getMasteryColor(mastery: number) {
  if (mastery >= 80) return "border-emerald-500/50 bg-emerald-500/10";
  if (mastery >= 60) return "border-amber-500/50 bg-amber-500/10";
  return "border-red-500/50 bg-red-500/10";
}

export default function KnowledgeMapPage() {
  const topics = cfmService.getTopics();
  const cfmDomains = cfmService.getDomains();
  const domainGroups = cfmDomains.map((domain) => ({
    domain,
    topics: topics.filter((t) => t.domain === domain),
    avgMastery: Math.round(
      topics
        .filter((t) => t.domain === domain)
        .reduce((sum, t) => sum + t.mastery, 0) /
        Math.max(topics.filter((t) => t.domain === domain).length, 1)
    ),
  }));

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <PageHeader
        title="Knowledge Map"
        description="Visual overview of your mastery across all CFM domains."
      />

      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
        {domainGroups.map((group) => (
          <GlassCard key={group.domain} className="space-y-4">
            <div className="flex items-center gap-2">
              <Map className="h-4 w-4 text-primary" />
              <h3 className="text-sm font-semibold leading-tight">
                {group.domain}
              </h3>
            </div>
            <div className="flex items-center justify-between">
              <Badge
                variant={
                  group.avgMastery >= 80
                    ? "success"
                    : group.avgMastery >= 60
                      ? "warning"
                      : "danger"
                }
              >
                {group.avgMastery}% avg
              </Badge>
              <span className="text-xs text-muted-foreground">
                {group.topics.length} topics
              </span>
            </div>
            <Progress value={group.avgMastery} className="h-2" />
            <div className="space-y-2">
              {group.topics.map((topic) => (
                <div
                  key={topic.id}
                  className={`rounded-lg border p-2.5 ${getMasteryColor(topic.mastery)}`}
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium">{topic.name}</span>
                    <span>{topic.mastery}%</span>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}
