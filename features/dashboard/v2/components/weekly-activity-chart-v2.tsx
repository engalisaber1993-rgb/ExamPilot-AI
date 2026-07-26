"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { BarChart3 } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { GlassPanel } from "./glass-panel";
import { staggerContainer, staggerItem } from "../../lib/motion";

export function WeeklyActivityChartV2() {
  const { studyTimeByDay } = cfmService.getAnalytics();
  const stats = cfmService.getDashboardStats();
  const max = Math.max(...studyTimeByDay.map((d) => d.hours), 1);
  const total = studyTimeByDay.reduce((s, d) => s + d.hours, 0);
  const today = new Date().toLocaleDateString("en-US", { weekday: "short" });
  const goalPct = Math.min(100, (stats.weeklyCompletedHours / stats.weeklyGoalHours) * 100);

  return (
    <GlassPanel variant="elevated" padding="md" hover className="h-full">
      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-indigo-400" />
            <h2 className="text-lg font-semibold tracking-tight">Weekly study</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            {total.toFixed(1)}h logged · goal {stats.weeklyGoalHours}h
          </p>
        </div>
        <Button variant="ghost" size="sm" asChild className="text-xs">
          <Link href={ROUTES.analytics}>Analytics</Link>
        </Button>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="flex h-44 items-end gap-2 sm:gap-3"
      >
        {studyTimeByDay.map((day) => {
          const h = (day.hours / max) * 100;
          const isToday = day.day === today;
          return (
            <motion.div
              key={day.day}
              variants={staggerItem}
              className="group flex flex-1 flex-col items-center gap-2"
            >
              <span className="text-[11px] font-medium tabular-nums text-muted-foreground group-hover:text-foreground">
                {day.hours}h
              </span>
              <div className="relative flex w-full flex-1 items-end">
                <motion.div
                  initial={{ height: 0 }}
                  whileInView={{ height: `${h}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  className={cn(
                    "w-full min-h-[6px] rounded-t-lg transition-all",
                    isToday
                      ? "bg-gradient-to-t from-indigo-600 to-violet-400 shadow-lg shadow-indigo-500/30"
                      : "bg-gradient-to-t from-indigo-600/50 to-indigo-400/30 group-hover:from-indigo-600/70"
                  )}
                />
              </div>
              <span
                className={cn(
                  "text-[11px] font-medium",
                  isToday ? "text-indigo-400" : "text-muted-foreground"
                )}
              >
                {day.day}
              </span>
            </motion.div>
          );
        })}
      </motion.div>

      <div className="mt-8 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
        <div className="mb-2 flex justify-between text-xs">
          <span className="text-muted-foreground">Weekly goal</span>
          <span className="font-semibold tabular-nums">
            {stats.weeklyCompletedHours}h / {stats.weeklyGoalHours}h
          </span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
          <motion.div
            initial={{ width: 0 }}
            whileInView={{ width: `${goalPct}%` }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400"
          />
        </div>
      </div>
    </GlassPanel>
  );
}
