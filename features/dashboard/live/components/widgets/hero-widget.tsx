"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Flame, Sparkles } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import { WidgetId } from "@/types/dashboard/enums";
import type { HeroWidgetData } from "@/types/dashboard";
import { WidgetShell } from "../widget-shell";
import { GlassPanel } from "../../../v2/components/glass-panel";
import { MetricCountdown } from "../../../v2/components/metric-countdown";
import { MetricReadiness } from "../../../v2/components/metric-readiness";
import { MetricSpeedometer } from "../../../v2/components/metric-speedometer";

function HeroContent({ data }: { data: HeroWidgetData }) {
  return (
    <section className="relative">
      <div className="pointer-events-none absolute -inset-x-6 -top-8 bottom-0 overflow-hidden rounded-[2rem]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(99,102,241,0.18),transparent)]" />
      </div>

      <div className="grid gap-12 xl:grid-cols-[1fr_1.15fr] xl:items-center xl:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
          className="space-y-8"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-indigo-200">
            <Sparkles className="h-3.5 w-3.5" />
            {data.certification}
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.5rem] lg:leading-[1.05]">
              Good to see you,
              <br />
              <span className="bg-gradient-to-r from-white via-indigo-100 to-violet-200 bg-clip-text text-transparent">
                {data.firstName}
              </span>
            </h1>
            <p className="max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg">
              You&apos;re{" "}
              <span className="font-medium text-foreground">{data.overallProgress}%</span>{" "}
              through your prep. Stay consistent — exam day is approaching.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="flex items-center gap-2 rounded-xl border border-orange-500/20 bg-orange-500/10 px-4 py-2.5">
              <Flame className="h-4 w-4 text-orange-400" />
              <span className="text-sm">
                <span className="font-semibold text-orange-300">{data.studyStreak}</span>
                <span className="text-muted-foreground"> day streak</span>
              </span>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm text-muted-foreground">
              Best streak{" "}
              <span className="font-semibold text-foreground">{data.longestStreak} days</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <Button asChild size="lg" className="h-12 rounded-xl px-7 shadow-lg shadow-indigo-500/20">
              <Link href={ROUTES.study} className="group gap-2">
                Continue studying
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </Button>
            <Button asChild variant="glass" size="lg" className="h-12 rounded-xl px-6">
              <Link href={ROUTES.practice}>Quick practice</Link>
            </Button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="grid gap-4 sm:grid-cols-3"
        >
          <GlassPanel variant="subtle" padding="sm" className="flex items-center justify-center sm:col-span-3 xl:col-span-1 xl:row-span-2">
            <MetricCountdown days={data.daysUntilExam} examDate={data.examDate} />
          </GlassPanel>
          <GlassPanel variant="subtle" padding="sm" className="flex items-center justify-center">
            <MetricReadiness score={data.readinessScore} trend={data.readinessTrend} />
          </GlassPanel>
          <GlassPanel variant="subtle" padding="sm" className="flex items-center justify-center sm:col-span-2 xl:col-span-1">
            <MetricSpeedometer value={data.passProbability} />
          </GlassPanel>
        </motion.div>
      </div>
    </section>
  );
}

export function HeroWidget() {
  return (
    <WidgetShell
      widgetId={WidgetId.HERO}
      variant="dark"
      padding="lg"
      className="rounded-[1.75rem] border-white/[0.06]"
      showRefresh={false}
    >
      {(data) => <HeroContent data={data} />}
    </WidgetShell>
  );
}
