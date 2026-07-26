"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  PenLine,
  ClipboardList,
  Layers,
  Bot,
  AlertCircle,
  BookOpen,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { AnimatedGlassCard } from "./animated-glass-card";
import { SectionHeader } from "./section-header";
import { staggerContainer, staggerItem } from "../lib/motion";

const actions = [
  {
    title: "Quick Practice",
    description: "10 random CFM questions",
    href: ROUTES.practice,
    icon: PenLine,
    color: "text-blue-400 bg-blue-500/10 border-blue-500/20",
  },
  {
    title: "Start Mock Exam",
    description: "Full-length simulation",
    href: ROUTES.mockExams,
    icon: ClipboardList,
    color: "text-violet-400 bg-violet-500/10 border-violet-500/20",
  },
  {
    title: "Review Mistakes",
    description: "Fix weak areas",
    href: ROUTES.mistakeBank,
    icon: AlertCircle,
    color: "text-rose-400 bg-rose-500/10 border-rose-500/20",
  },
  {
    title: "Flashcard Drill",
    description: "Spaced repetition",
    href: ROUTES.flashcards,
    icon: Layers,
    color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    title: "Ask AI Tutor",
    description: "Get instant help",
    href: ROUTES.aiTutor,
    icon: Bot,
    color: "text-primary bg-primary/10 border-primary/20",
  },
  {
    title: "Study Module",
    description: "Continue learning",
    href: ROUTES.study,
    icon: BookOpen,
    color: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  },
];

export function QuickActions() {
  return (
    <AnimatedGlassCard delay={0.05}>
      <SectionHeader
        title="Quick Actions"
        description="Jump into your next learning activity"
      />

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {actions.map((action) => (
          <motion.div key={action.href + action.title} variants={staggerItem}>
            <Link
              href={action.href}
              className="group flex h-full flex-col items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm transition-all hover:border-primary/30 hover:bg-white/[0.08] hover:shadow-lg hover:shadow-primary/5"
            >
              <div
                className={`flex h-10 w-10 items-center justify-center rounded-lg border ${action.color} transition-transform group-hover:scale-110`}
              >
                <action.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium">{action.title}</p>
                <p className="text-xs text-muted-foreground">
                  {action.description}
                </p>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </AnimatedGlassCard>
  );
}
