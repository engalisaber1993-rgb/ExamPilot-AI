"use client";

import { motion } from "framer-motion";
import {
  ClipboardList,
  PenLine,
  Layers,
  BookOpen,
  RotateCcw,
} from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { formatRelativeTime } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { AnimatedGlassCard } from "./animated-glass-card";
import { SectionHeader } from "./section-header";
import type { ActivityType } from "@/types";
import { staggerContainer, staggerItem } from "../lib/motion";

const activityIcons: Record<ActivityType, typeof PenLine> = {
  practice: PenLine,
  mock_exam: ClipboardList,
  flashcard: Layers,
  study: BookOpen,
  review: RotateCcw,
};

const activityLabels: Record<ActivityType, string> = {
  practice: "Practice",
  mock_exam: "Mock Exam",
  flashcard: "Flashcards",
  study: "Study",
  review: "Review",
};

export function RecentActivity() {
  const recentActivity = cfmService.getRecentActivity();

  return (
    <AnimatedGlassCard delay={0.1}>
      <SectionHeader
        title="Recent Activity"
        description="Your latest learning sessions"
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="space-y-3"
      >
        {recentActivity.map((activity) => {
          const Icon = activityIcons[activity.type];
          return (
            <motion.div
              key={activity.id}
              variants={staggerItem}
              whileHover={{ x: 4 }}
              className="flex items-start gap-3 rounded-lg border border-transparent p-2 transition-colors hover:border-white/10 hover:bg-white/5"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                <Icon className="h-4 w-4 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-medium">{activity.title}</p>
                  {activity.score !== undefined && (
                    <Badge variant="secondary" className="shrink-0 text-xs">
                      {activity.score}%
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  {activity.description}
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {activityLabels[activity.type]}
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    {formatRelativeTime(activity.timestamp)}
                  </span>
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </AnimatedGlassCard>
  );
}
