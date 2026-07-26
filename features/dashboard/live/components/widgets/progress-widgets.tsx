"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { TrendingDown, TrendingUp, Target } from "lucide-react";
import { ROUTES } from "@/constants/routes";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { WidgetId } from "@/types/dashboard/enums";
import type {
  StudyProgressWidgetData,
  WeakAreasWidgetData,
  StrongAreasWidgetData,
  KnowledgeMapWidgetData,
  UpcomingMockExamsWidgetData,
} from "@/types/dashboard";
import { WidgetShell } from "../widget-shell";
import { staggerContainer, staggerItem } from "../../../lib/motion";

export function StudyProgressWidget() {
  return (
    <WidgetShell widgetId={WidgetId.STUDY_PROGRESS} title="Study Progress" hover>
      {(data: StudyProgressWidgetData) => (
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Overall</span>
              <span className="font-semibold">{data.overallProgress}%</span>
            </div>
            <Progress value={data.overallProgress} className="h-2" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="text-xs text-muted-foreground">Domains</p>
              <p className="text-lg font-semibold">{data.domainsCompleted}/{data.totalDomains}</p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="text-xs text-muted-foreground">Lessons</p>
              <p className="text-lg font-semibold">{data.lessonsCompleted}/{data.totalLessons}</p>
            </div>
            <div className="col-span-2 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <p className="text-xs text-muted-foreground">Questions answered</p>
              <p className="text-lg font-semibold">{data.questionsAnswered.toLocaleString()}</p>
            </div>
          </div>
        </div>
      )}
    </WidgetShell>
  );
}

export function WeakAreasWidget() {
  return (
    <WidgetShell widgetId={WidgetId.WEAK_AREAS} title="Weak Areas" emptyMessage="No weak areas identified.">
      {(data: WeakAreasWidgetData) => (
        <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="space-y-2">
          {data.areas.map((area) => (
            <motion.li key={area.id} variants={staggerItem} className="flex items-center gap-3 rounded-xl border border-rose-500/10 bg-rose-500/5 p-3">
              <TrendingDown className="h-4 w-4 shrink-0 text-rose-400" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{area.name}</p>
                <p className="text-xs text-muted-foreground">{area.domain}</p>
              </div>
              <span className="text-sm font-semibold text-rose-400">{area.mastery}%</span>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </WidgetShell>
  );
}

export function StrongAreasWidget() {
  return (
    <WidgetShell widgetId={WidgetId.STRONG_AREAS} title="Strong Areas" emptyMessage="Keep studying to identify strong areas.">
      {(data: StrongAreasWidgetData) => (
        <motion.ul variants={staggerContainer} initial="hidden" animate="visible" className="space-y-2">
          {data.areas.map((area) => (
            <motion.li key={area.id} variants={staggerItem} className="flex items-center gap-3 rounded-xl border border-emerald-500/10 bg-emerald-500/5 p-3">
              <TrendingUp className="h-4 w-4 shrink-0 text-emerald-400" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{area.name}</p>
                <p className="text-xs text-muted-foreground">{area.domain}</p>
              </div>
              <span className="text-sm font-semibold text-emerald-400">{area.mastery}%</span>
            </motion.li>
          ))}
        </motion.ul>
      )}
    </WidgetShell>
  );
}

export function KnowledgeMapWidget() {
  return (
    <WidgetShell widgetId={WidgetId.KNOWLEDGE_MAP} title="Knowledge Map Progress" variant="elevated">
      {(data: KnowledgeMapWidgetData) => (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Overall mastery</span>
            <span className="text-lg font-semibold">{data.overallMastery}%</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {data.domains.map((domain) => (
              <div key={domain.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium">{domain.name}</p>
                  <span className="text-xs font-semibold">{domain.mastery}%</span>
                </div>
                <Progress value={domain.mastery} className="mb-2 h-1.5" />
                <p className="text-xs text-muted-foreground">
                  {domain.completedTopics}/{domain.topicCount} topics
                </p>
              </div>
            ))}
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href={ROUTES.knowledgeMap}>Open knowledge map</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}

export function UpcomingMockExamsWidget() {
  return (
    <WidgetShell widgetId={WidgetId.UPCOMING_MOCK_EXAMS} title="Upcoming Mock Exams" emptyMessage="No mock exams scheduled.">
      {(data: UpcomingMockExamsWidgetData) => (
        <div className="space-y-3">
          {data.inProgressExam && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-4">
              <p className="text-sm font-semibold text-amber-300">In Progress</p>
              <p className="mt-1 text-sm">{data.inProgressExam.title}</p>
              <Button asChild size="sm" className="mt-3">
                <Link href={ROUTES.mockExams}>Resume exam</Link>
              </Button>
            </div>
          )}
          {data.exams.slice(0, 3).map((exam) => (
            <div key={exam.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <Target className="h-4 w-4 shrink-0 text-violet-400" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">{exam.title}</p>
                <p className="text-xs text-muted-foreground">
                  {exam.questionCount} questions · {exam.duration} min
                </p>
              </div>
            </div>
          ))}
          <Button asChild variant="outline" size="sm" className="w-full">
            <Link href={ROUTES.mockExams}>View all mock exams</Link>
          </Button>
        </div>
      )}
    </WidgetShell>
  );
}
