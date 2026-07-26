"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Lock, Star, Trophy } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { GlassPanel } from "./glass-panel";
import { staggerContainer, staggerItem } from "../../lib/motion";

const shine = [
  "from-amber-400/25 via-yellow-500/10 to-orange-500/5",
  "from-violet-400/25 via-purple-500/10 to-indigo-500/5",
  "from-emerald-400/25 via-teal-500/10 to-cyan-500/5",
  "from-rose-400/25 via-pink-500/10 to-fuchsia-500/5",
];

export function AchievementsV2() {
  const all = cfmService.getAchievements();
  const earned = all.filter((a) => a.unlocked).slice(-4).reverse();
  const progress = all.filter((a) => !a.unlocked && a.progress).slice(0, +2);

  return (
    <GlassPanel variant="elevated" padding="md">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Trophy className="h-4 w-4 text-amber-400" />
            <h2 className="text-lg font-semibold tracking-tight">Achievements</h2>
          </div>
          <p className="text-sm text-muted-foreground">Celebrate your milestones</p>
        </div>
        <Button variant="ghost" size="sm" asChild className="text-xs">
          <Link href={ROUTES.achievements}>View all</Link>
        </Button>
      </div>

      {earned.length > 0 && (
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {earned.map((a, i) => (
            <motion.div
              key={a.id}
              variants={staggerItem}
              whileHover={{ scale: 1.04, rotate: 1 }}
              className={cn(
                "relative overflow-hidden rounded-2xl border border-amber-500/15 bg-gradient-to-b p-5 text-center",
                shine[i % shine.length]
              )}
            >
              <motion.span
                className="block text-4xl drop-shadow-md"
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.2 }}
              >
                {a.icon}
              </motion.span>
              <p className="mt-3 text-sm font-bold">{a.title}</p>
              <p className="mt-1 line-clamp-2 text-[10px] leading-snug text-muted-foreground">
                {a.description}
              </p>
              <div className="mt-2 flex items-center justify-center gap-1 text-[10px] font-medium text-amber-400">
                <Star className="h-3 w-3 fill-amber-400" />
                Unlocked
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}

      {progress.length > 0 && (
        <div>
          <p className="mb-3 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            In progress
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {progress.map((a) => (
              <div
                key={a.id}
                className="flex gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4"
              >
                <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white/[0.04]">
                  <span className="text-2xl grayscale opacity-50">{a.icon}</span>
                  <Lock className="absolute -bottom-1 -right-1 h-3.5 w-3.5 rounded-full bg-background p-0.5 text-muted-foreground" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-2">
                    <p className="text-sm font-semibold">{a.title}</p>
                    <span className="text-sm font-bold tabular-nums text-primary">
                      {a.progress}%
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{a.description}</p>
                  <Progress value={a.progress} className="mt-3 h-1.5 bg-white/[0.06]" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </GlassPanel>
  );
}
