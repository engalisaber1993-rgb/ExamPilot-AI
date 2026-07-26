"use client";

import { motion } from "framer-motion";
import {
  Activity,
  BarChart3,
  CalendarDays,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

export function DashboardPreview() {
  const t = useTranslations("landing.hero.dashboardPreview");

  const metrics = [
    { label: t("readiness"), value: "87%", icon: TrendingUp, color: "text-emerald-500" },
    { label: t("streak"), value: "14", icon: Activity, color: "text-orange-500" },
    { label: t("completed"), value: "342", icon: CheckCircle2, color: "text-indigo-500" },
  ];

  return (
    <div className="landing-glass-panel overflow-hidden rounded-2xl shadow-2xl shadow-black/10 dark:shadow-black/40">
      <div className="flex items-center gap-2 border-b border-border/60 px-4 py-3">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <span className="flex-1 text-center text-xs text-muted-foreground">
          {t("title")}
        </span>
      </div>

      <div className="p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">{t("welcome")}</p>
            <p className="text-lg font-semibold">{t("userName")}</p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-sm font-semibold text-white">
            AK
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {metrics.map(({ label, value, icon: Icon, color }) => (
            <div
              key={label}
              className="rounded-xl border border-border/50 bg-background/50 p-3 backdrop-blur-sm"
            >
              <Icon className={cn("mb-2 h-4 w-4", color)} />
              <p className="text-lg font-semibold">{value}</p>
              <p className="text-[10px] text-muted-foreground">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-border/50 bg-background/50 p-4">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium">{t("progressTitle")}</span>
            <BarChart3 className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
          <div className="flex h-24 items-end gap-1.5">
            {[40, 65, 45, 80, 55, 90, 70, 85, 60, 95, 75, 88].map((h, i) => (
              <motion.div
                key={i}
                initial={{ height: 0 }}
                animate={{ height: `${h}%` }}
                transition={{ delay: 0.5 + i * 0.05, duration: 0.5 }}
                className="flex-1 rounded-sm bg-gradient-to-t from-indigo-500/80 to-violet-400/60"
              />
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-xl border border-primary/20 bg-primary/5 p-3">
          <CalendarDays className="h-4 w-4 shrink-0 text-primary" />
          <div>
            <p className="text-xs font-medium">{t("examCountdown")}</p>
            <p className="text-[10px] text-muted-foreground">{t("examDate")}</p>
          </div>
          <span className="ms-auto text-sm font-semibold text-primary">23 {t("days")}</span>
        </div>
      </div>
    </div>
  );
}
