"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Trophy, Lock } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { AnimatedGlassCard } from "./animated-glass-card";
import { SectionHeader } from "./section-header";
import { cn } from "@/lib/utils";
import { staggerContainer, staggerItem } from "../lib/motion";

export function AchievementsPreview() {
  const achievements = cfmService.getAchievements();
  const unlocked = achievements.filter((a) => a.unlocked).slice(-3).reverse();
  const inProgress = achievements.filter((a) => !a.unlocked && a.progress).slice(0, 2);

  return (
    <AnimatedGlassCard delay={0.1}>
      <SectionHeader
        title="Achievements"
        description="Celebrate your milestones"
        icon={Trophy}
        action={
          <Button variant="ghost" size="sm" asChild>
            <Link href={ROUTES.achievements}>View All</Link>
          </Button>
        }
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="space-y-4"
      >
        {unlocked.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              Recently Unlocked
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {unlocked.map((achievement) => (
                <motion.div
                  key={achievement.id}
                  variants={staggerItem}
                  whileHover={{ scale: 1.02 }}
                  className="flex flex-col items-center rounded-xl border border-amber-500/20 bg-gradient-to-b from-amber-500/10 to-transparent p-4 text-center backdrop-blur-sm"
                >
                  <span className="text-2xl">{achievement.icon}</span>
                  <p className="mt-2 text-sm font-medium">{achievement.title}</p>
                  <p className="mt-0.5 line-clamp-2 text-[10px] text-muted-foreground">
                    {achievement.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {inProgress.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
              In Progress
            </p>
            <div className="space-y-3">
              {inProgress.map((achievement) => (
                <motion.div
                  key={achievement.id}
                  variants={staggerItem}
                  className="rounded-lg border border-white/10 bg-white/5 p-3 backdrop-blur-sm"
                >
                  <div className="mb-2 flex items-center gap-3">
                    <div className="relative">
                      <span className="text-xl grayscale-[30%]">{achievement.icon}</span>
                      <Lock className="absolute -bottom-1 -right-1 h-3 w-3 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{achievement.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {achievement.description}
                      </p>
                    </div>
                    <span className={cn("text-sm font-bold text-primary")}>
                      {achievement.progress}%
                    </span>
                  </div>
                  <Progress value={achievement.progress} className="h-1.5" />
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </AnimatedGlassCard>
  );
}
