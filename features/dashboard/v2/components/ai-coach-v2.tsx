"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { GlassPanel } from "./glass-panel";
import { staggerContainer, staggerItem } from "../../lib/motion";

type Rec = {
  id: string;
  priority: "high" | "medium" | "low";
  title: string;
  body: string;
  action: string;
  href: string;
};

function buildRecs(): Rec[] {
  const weak = cfmService.getWeakTopics().slice(0, 2);
  const stats = cfmService.getDashboardStats();
  const recs: Rec[] = [];

  if (weak[0]) {
    recs.push({
      id: "1",
      priority: "high",
      title: `Focus: ${weak[0].name}`,
      body: `${weak[0].mastery}% mastery — a 30-min drill could add 8–12 points.`,
      action: "Practice now",
      href: ROUTES.practice,
    });
  }

  if (stats.readinessScore < 85) {
    recs.push({
      id: "2",
      priority: "medium",
      title: "Schedule a mock exam",
      body: `${85 - stats.readinessScore} points from target readiness. Simulate real conditions.`,
      action: "View mocks",
      href: ROUTES.mockExams,
    });
  }

  if (weak[1]) {
    recs.push({
      id: "3",
      priority: "medium",
      title: `Review ${weak[1].domain}`,
      body: `Flashcards on ${weak[1].name} — quick wins before your next block.`,
      action: "Open flashcards",
      href: ROUTES.flashcards,
    });
  }

  recs.push({
    id: "4",
    priority: "low",
    title: "Personalized study plan",
    body: "AI Mentor can map a week-by-week strategy to your exam date.",
    action: "Ask AI Mentor",
    href: ROUTES.aiMentor,
  });

  return recs;
}

const priorityStyle = {
  high: { badge: "bg-rose-500/15 text-rose-400", icon: AlertTriangle },
  medium: { badge: "bg-amber-500/15 text-amber-400", icon: Lightbulb },
  low: { badge: "bg-indigo-500/15 text-indigo-300", icon: Sparkles },
};

export function AICoachV2() {
  const recs = buildRecs();

  return (
    <GlassPanel variant="elevated" padding="md" hover className="h-full">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Bot className="h-4 w-4 text-indigo-400" />
            <h2 className="text-lg font-semibold tracking-tight">AI Coach</h2>
          </div>
          <p className="text-sm text-muted-foreground">Tailored to your weak spots</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          Live
        </span>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="space-y-3"
      >
        {recs.map((rec) => {
          const style = priorityStyle[rec.priority];
          const Icon = style.icon;
          return (
            <motion.div
              key={rec.id}
              variants={staggerItem}
              whileHover={{ x: 4 }}
              className="group rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition-colors hover:border-white/10 hover:bg-white/[0.04]"
            >
              <div className="flex gap-3">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    style.badge
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold">{rec.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{rec.body}</p>
                  <Link
                    href={rec.href}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-400 transition-colors hover:text-indigo-300"
                  >
                    {rec.action}
                    <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </GlassPanel>
  );
}
