"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ClipboardList, Clock, FileQuestion, Play } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AnimatedGlassCard } from "./animated-glass-card";
import { SectionHeader } from "./section-header";
import { getNextMockExamPlan } from "../lib/dashboard-metrics";
import { fadeInUp } from "../lib/motion";

export function UpcomingMockExam() {
  const mockExam = getNextMockExamPlan();
  const scheduledDate = new Date(mockExam.scheduledAt);
  const dateStr = scheduledDate.toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
  const timeStr = scheduledDate.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <AnimatedGlassCard delay={0.15}>
      <SectionHeader
        title="Upcoming Mock Exam"
        description="Your next full-length simulation"
        icon={ClipboardList}
      />

      <motion.div
        variants={fadeInUp}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="relative overflow-hidden rounded-xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 to-primary/10 p-5 backdrop-blur-sm"
      >
        <div className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-violet-500/20 blur-2xl" />

        <div className="relative space-y-4">
          <div>
            <Badge variant="secondary" className="mb-2 border-violet-500/20 bg-violet-500/10 text-violet-300">
              Scheduled
            </Badge>
            <h4 className="text-lg font-semibold">{mockExam.title}</h4>
            <p className="text-sm text-muted-foreground">{mockExam.topic}</p>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
              <Clock className="h-4 w-4 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">Duration</p>
                <p className="text-sm font-medium">{mockExam.duration} min</p>
              </div>
            </div>
            {"questions" in mockExam && mockExam.questions && (
              <div className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2">
                <FileQuestion className="h-4 w-4 text-violet-400" />
                <div>
                  <p className="text-xs text-muted-foreground">Questions</p>
                  <p className="text-sm font-medium">{mockExam.questions}</p>
                </div>
              </div>
            )}
            <div className="col-span-2 flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2 sm:col-span-1">
              <ClipboardList className="h-4 w-4 text-emerald-400" />
              <div>
                <p className="text-xs text-muted-foreground">When</p>
                <p className="text-sm font-medium">{dateStr}</p>
                <p className="text-[10px] text-muted-foreground">{timeStr}</p>
              </div>
            </div>
          </div>

          <Button className="w-full gap-2 shadow-lg shadow-violet-500/20" asChild>
            <Link href={ROUTES.mockExams}>
              <Play className="h-4 w-4" />
              Prepare for Mock Exam
            </Link>
          </Button>
        </div>
      </motion.div>
    </AnimatedGlassCard>
  );
}
