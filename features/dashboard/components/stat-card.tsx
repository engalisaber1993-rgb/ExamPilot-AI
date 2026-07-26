"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { staggerItem } from "../lib/motion";

type StatCardProps = {
  label: string;
  value: string | number;
  icon: LucideIcon;
  iconClassName?: string;
  trend?: string;
};

/** Compact statistics tile used in the dashboard stats grid. */
export function StatCard({
  label,
  value,
  icon: Icon,
  iconClassName,
  trend,
}: StatCardProps) {
  return (
    <motion.div
      variants={staggerItem}
      className="group relative overflow-hidden rounded-xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl transition-colors hover:border-primary/30 hover:bg-white/[0.07]"
    >
      <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-primary/10 blur-2xl transition-opacity group-hover:opacity-100 opacity-0" />
      <div className="relative flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="text-2xl font-bold tracking-tight">{value}</p>
          {trend && (
            <p className="text-xs text-emerald-400">{trend}</p>
          )}
        </div>
        <div
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10",
            iconClassName
          )}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </motion.div>
  );
}
