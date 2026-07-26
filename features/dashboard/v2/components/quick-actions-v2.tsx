"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUpRight,
  BookOpen,
  Bot,
  ClipboardList,
  Layers,
  PenLine,
} from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { GlassPanel } from "./glass-panel";
import { staggerContainer, staggerItem } from "../../lib/motion";

const actions = [
  {
    title: "Practice",
    desc: "10 questions",
    href: ROUTES.practice,
    icon: PenLine,
    grad: "from-blue-500/20 to-cyan-500/5",
    iconBg: "bg-blue-500/15 text-blue-400",
  },
  {
    title: "Mock exam",
    desc: "Full sim",
    href: ROUTES.mockExams,
    icon: ClipboardList,
    grad: "from-violet-500/20 to-purple-500/5",
    iconBg: "bg-violet-500/15 text-violet-400",
  },
  {
    title: "Mistakes",
    desc: "Review gaps",
    href: ROUTES.mistakeBank,
    icon: AlertCircle,
    grad: "from-rose-500/20 to-pink-500/5",
    iconBg: "bg-rose-500/15 text-rose-400",
  },
  {
    title: "Flashcards",
    desc: "Spaced rep",
    href: ROUTES.flashcards,
    icon: Layers,
    grad: "from-emerald-500/20 to-teal-500/5",
    iconBg: "bg-emerald-500/15 text-emerald-400",
  },
  {
    title: "AI Tutor",
    desc: "Instant help",
    href: ROUTES.aiTutor,
    icon: Bot,
    grad: "from-indigo-500/20 to-violet-500/5",
    iconBg: "bg-indigo-500/15 text-indigo-400",
  },
  {
    title: "Study",
    desc: "Continue",
    href: ROUTES.study,
    icon: BookOpen,
    grad: "from-amber-500/20 to-orange-500/5",
    iconBg: "bg-amber-500/15 text-amber-400",
  },
];

export function QuickActionsV2() {
  return (
    <GlassPanel variant="default" padding="md">
      <div className="mb-5">
        <h2 className="text-lg font-semibold tracking-tight">Quick actions</h2>
        <p className="text-sm text-muted-foreground">Jump into your next session</p>
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6"
      >
        {actions.map((a) => (
          <motion.div key={a.href} variants={staggerItem}>
            <Link href={a.href} className="block h-full">
              <motion.div
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/[0.08] bg-gradient-to-br p-4 transition-shadow hover:shadow-xl hover:shadow-indigo-500/5",
                  a.grad
                )}
              >
                <div className="mb-4 flex items-start justify-between">
                  <div
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-110",
                      a.iconBg
                    )}
                  >
                    <a.icon className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground" />
                </div>
                <p className="text-sm font-semibold">{a.title}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{a.desc}</p>
              </motion.div>
            </Link>
          </motion.div>
        ))}
      </motion.div>
    </GlassPanel>
  );
}
