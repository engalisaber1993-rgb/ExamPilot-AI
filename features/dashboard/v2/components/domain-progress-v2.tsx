"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, TrendingDown, TrendingUp } from "lucide-react";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { GlassPanel } from "./glass-panel";
import { staggerContainer, staggerItem } from "../../lib/motion";

export function DomainProgressV2() {
  const strong = cfmService.getStrongTopics().slice(0, 4);
  const weak = cfmService.getWeakTopics().slice(0, 4);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <GlassPanel variant="elevated" padding="md" hover className="border-emerald-500/10">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-emerald-400" />
            <h2 className="text-lg font-semibold tracking-tight">Strong domains</h2>
          </div>
          <ArrowUpRight className="h-4 w-4 text-emerald-400/60" />
        </div>
        <motion.ul
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="space-y-3"
        >
          {strong.map((topic) => (
            <motion.li key={topic.id} variants={staggerItem}>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium">{topic.name}</p>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-emerald-400">
                  {topic.mastery}%
                </span>
              </div>
              <Progress
                value={topic.mastery}
                className="h-1.5 bg-white/[0.06]"
                indicatorClassName="bg-emerald-500"
              />
              <p className="mt-1 text-[11px] text-muted-foreground">{topic.domain}</p>
            </motion.li>
          ))}
        </motion.ul>
      </GlassPanel>

      <GlassPanel variant="elevated" padding="md" hover className="border-rose-500/10">
        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingDown className="h-4 w-4 text-rose-400" />
            <h2 className="text-lg font-semibold tracking-tight">Needs focus</h2>
          </div>
          <Button variant="ghost" size="sm" asChild className="h-8 text-xs">
            <Link href={ROUTES.knowledgeMap}>Map</Link>
          </Button>
        </div>
        <motion.ul
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="space-y-3"
        >
          {weak.map((topic) => (
            <motion.li key={topic.id} variants={staggerItem}>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <p className="truncate text-sm font-medium">{topic.name}</p>
                <span className="shrink-0 text-sm font-semibold tabular-nums text-rose-400">
                  {topic.mastery}%
                </span>
              </div>
              <Progress
                value={topic.mastery}
                className="h-1.5 bg-white/[0.06]"
                indicatorClassName="bg-rose-500"
              />
              <div className="mt-1 flex items-center justify-between">
                <p className="text-[11px] text-muted-foreground">{topic.domain}</p>
                <Link
                  href={ROUTES.practice}
                  className={cn(
                    "inline-flex items-center gap-0.5 text-[11px] font-medium text-rose-400 hover:text-rose-300"
                  )}
                >
                  Drill
                  <ArrowDownRight className="h-3 w-3" />
                </Link>
              </div>
            </motion.li>
          ))}
        </motion.ul>
      </GlassPanel>
    </div>
  );
}
