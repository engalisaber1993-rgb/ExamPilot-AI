"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Bot, Lightbulb, ArrowRight, AlertTriangle } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AnimatedGlassCard } from "./animated-glass-card";
import { SectionHeader } from "./section-header";
import { staggerContainer, staggerItem } from "../lib/motion";

function buildRecommendations() {
  const weakTopics = cfmService.getWeakTopics().slice(0, 2);
  const stats = cfmService.getDashboardStats();
  const recommendations = [];

  if (weakTopics[0]) {
    recommendations.push({
      id: "rec-1",
      priority: "high" as const,
      title: `Focus on ${weakTopics[0].name}`,
      description: `Your mastery is at ${weakTopics[0].mastery}%. A 30-minute practice session could boost this domain significantly.`,
      action: "Start Practice",
      href: ROUTES.practice,
    });
  }

  if (stats.readinessScore < 85) {
    recommendations.push({
      id: "rec-2",
      priority: "medium" as const,
      title: "Schedule a mock exam this week",
      description: `You're ${85 - stats.readinessScore} points from exam readiness. A full simulation will identify remaining gaps.`,
      action: "View Mock Exams",
      href: ROUTES.mockExams,
    });
  }

  if (weakTopics[1]) {
    recommendations.push({
      id: "rec-3",
      priority: "medium" as const,
      title: `Review ${weakTopics[1].domain}`,
      description: `${weakTopics[1].name} needs attention. Use flashcards for quick reinforcement before your next session.`,
      action: "Open Flashcards",
      href: ROUTES.flashcards,
    });
  }

  recommendations.push({
    id: "rec-4",
    priority: "low" as const,
    title: "Ask your AI Mentor",
    description:
      "Get a personalized study strategy based on your recent performance and upcoming exam timeline.",
    action: "Chat with Mentor",
    href: ROUTES.aiMentor,
  });

  return recommendations;
}

const priorityStyles = {
  high: "border-rose-500/30 bg-rose-500/10 text-rose-400",
  medium: "border-amber-500/30 bg-amber-500/10 text-amber-400",
  low: "border-blue-500/30 bg-blue-500/10 text-blue-400",
};

export function AICoach() {
  const recommendations = buildRecommendations();

  return (
    <AnimatedGlassCard delay={0.05} glow>
      <SectionHeader
        title="AI Coach"
        description="Personalized recommendations for today"
        icon={Bot}
        action={
          <Badge variant="secondary" className="gap-1 border-primary/20 bg-primary/10">
            <Lightbulb className="h-3 w-3" />
            Daily Insights
          </Badge>
        }
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="space-y-3"
      >
        {recommendations.map((rec) => (
          <motion.div
            key={rec.id}
            variants={staggerItem}
            whileHover={{ x: 4 }}
            className="group flex items-start gap-4 rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-colors hover:border-primary/20 hover:bg-white/[0.07]"
          >
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${priorityStyles[rec.priority]}`}
            >
              {rec.priority === "high" ? (
                <AlertTriangle className="h-4 w-4" />
              ) : (
                <Lightbulb className="h-4 w-4" />
              )}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium">{rec.title}</p>
                <Badge
                  variant="outline"
                  className="text-[10px] capitalize"
                >
                  {rec.priority}
                </Badge>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {rec.description}
              </p>
              <Button
                variant="link"
                size="sm"
                className="h-auto p-0 text-xs text-primary"
                asChild
              >
                <Link href={rec.href} className="group/link inline-flex items-center gap-1">
                  {rec.action}
                  <ArrowRight className="h-3 w-3 transition-transform group-hover/link:translate-x-0.5" />
                </Link>
              </Button>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </AnimatedGlassCard>
  );
}
