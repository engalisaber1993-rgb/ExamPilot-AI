"use client";

import { motion } from "framer-motion";
import {
  BookOpen,
  ClipboardList,
  Clock,
  Layers,
  RotateCcw,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { cn } from "@/lib/utils";
import { GlassPanel } from "./glass-panel";
import { staggerContainer, staggerItem } from "../../lib/motion";

const typeConfig: Record<
  string,
  { icon: LucideIcon; color: string; label: string }
> = {
  mock_exam: { icon: ClipboardList, color: "text-violet-400 bg-violet-500/15", label: "Mock" },
  practice: { icon: BookOpen, color: "text-blue-400 bg-blue-500/15", label: "Practice" },
  flashcard: { icon: Layers, color: "text-emerald-400 bg-emerald-500/15", label: "Cards" },
  study: { icon: BookOpen, color: "text-indigo-400 bg-indigo-500/15", label: "Study" },
  review: { icon: RotateCcw, color: "text-amber-400 bg-amber-500/15", label: "Review" },
};

function formatTime(iso: string) {
  const d = new Date(iso);
  const now = new Date();
  const diff = now.getTime() - d.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Yesterday";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function RecentActivityV2() {
  const activities = cfmService.getRecentActivity().slice(0, 5);

  return (
    <GlassPanel variant="elevated" padding="md" hover className="h-full">
      <div className="mb-6 flex items-center gap-2">
        <Clock className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-lg font-semibold tracking-tight">Recent activity</h2>
      </div>

      <motion.ul
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="space-y-1"
      >
        {activities.map((act, i) => {
          const cfg = typeConfig[act.type] ?? typeConfig.study;
          const Icon = cfg.icon;
          return (
            <motion.li
              key={act.id}
              variants={staggerItem}
              className="group flex gap-3 rounded-xl p-3 transition-colors hover:bg-white/[0.03]"
            >
              <div className="relative flex flex-col items-center">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg",
                    cfg.color
                  )}
                >
                  <Icon className="h-4 w-4" />
                </div>
                {i < activities.length - 1 && (
                  <div className="mt-1 w-px flex-1 bg-white/[0.06]" />
                )}
              </div>
              <div className="min-w-0 flex-1 pb-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium">{act.title}</p>
                  {act.score !== undefined && (
                    <span
                      className={cn(
                        "shrink-0 rounded-md px-2 py-0.5 text-[11px] font-semibold tabular-nums",
                        act.score >= 80
                          ? "bg-emerald-500/15 text-emerald-400"
                          : act.score >= 60
                            ? "bg-amber-500/15 text-amber-400"
                            : "bg-rose-500/15 text-rose-400"
                      )}
                    >
                      {act.score}%
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-muted-foreground">{act.description}</p>
                <p className="mt-1 text-[11px] text-muted-foreground/70">
                  {formatTime(act.timestamp)}
                </p>
              </div>
            </motion.li>
          );
        })}
      </motion.ul>
    </GlassPanel>
  );
}
