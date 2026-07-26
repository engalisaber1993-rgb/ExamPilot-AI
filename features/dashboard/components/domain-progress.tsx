"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { AnimatedGlassCard } from "./animated-glass-card";
import { SectionHeader } from "./section-header";
import { staggerContainer, staggerItem } from "../lib/motion";

const domainColors = [
  "from-blue-500/20 to-cyan-500/10 border-blue-500/20",
  "from-violet-500/20 to-purple-500/10 border-violet-500/20",
  "from-emerald-500/20 to-teal-500/10 border-emerald-500/20",
  "from-amber-500/20 to-orange-500/10 border-amber-500/20",
  "from-rose-500/20 to-pink-500/10 border-rose-500/20",
  "from-indigo-500/20 to-blue-500/10 border-indigo-500/20",
  "from-fuchsia-500/20 to-violet-500/10 border-fuchsia-500/20",
  "from-sky-500/20 to-blue-500/10 border-sky-500/20",
];

function getMasteryLabel(mastery: number): string {
  if (mastery >= 85) return "Strong";
  if (mastery >= 70) return "Good";
  if (mastery >= 50) return "Developing";
  return "Needs Focus";
}

function getMasteryColor(mastery: number): string {
  if (mastery >= 85) return "text-emerald-400";
  if (mastery >= 70) return "text-blue-400";
  if (mastery >= 50) return "text-amber-400";
  return "text-rose-400";
}

function getProgressColor(mastery: number): string {
  if (mastery >= 85) return "bg-emerald-500";
  if (mastery >= 70) return "bg-blue-500";
  if (mastery >= 50) return "bg-amber-500";
  return "bg-rose-500";
}

export function DomainProgress() {
  const { domainMastery } = cfmService.getAnalytics();

  return (
    <AnimatedGlassCard delay={0.1}>
      <SectionHeader
        title="Progress by Domain"
        description="Mastery across all CFM exam domains"
        icon={BarChart3}
        action={
          <Button variant="ghost" size="sm" asChild>
            <Link href={ROUTES.knowledgeMap}>Knowledge Map</Link>
          </Button>
        }
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-20px" }}
        className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
      >
        {domainMastery.map((domain, index) => (
          <motion.div
            key={domain.domain}
            variants={staggerItem}
            whileHover={{ y: -4, transition: { duration: 0.2 } }}
            className={cn(
              "group relative overflow-hidden rounded-xl border bg-gradient-to-br p-4 backdrop-blur-sm transition-shadow hover:shadow-lg hover:shadow-primary/5",
              domainColors[index % domainColors.length]
            )}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <p className="line-clamp-2 text-sm font-medium leading-snug">
                  {domain.domain}
                </p>
                <span className={cn("shrink-0 text-lg font-bold", getMasteryColor(domain.mastery))}>
                  {domain.mastery}%
                </span>
              </div>
              <Progress
                value={domain.mastery}
                className="h-1.5 bg-white/10"
                indicatorClassName={getProgressColor(domain.mastery)}
              />
              <p className={cn("text-xs font-medium", getMasteryColor(domain.mastery))}>
                {getMasteryLabel(domain.mastery)}
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </AnimatedGlassCard>
  );
}
