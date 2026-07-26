"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type GlassPanelProps = Omit<HTMLMotionProps<"div">, "children"> & {
  children?: ReactNode;
  variant?: "default" | "elevated" | "subtle" | "dark";
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
};

const paddingMap = {
  none: "",
  sm: "p-4",
  md: "p-5 sm:p-6",
  lg: "p-6 sm:p-8",
};

const variantMap = {
  default:
    "border border-white/10 bg-white/70 shadow-[0_8px_32px_rgba(15,23,42,0.06)] backdrop-blur-2xl dark:border-white/[0.08] dark:bg-white/[0.04] dark:shadow-[0_8px_40px_rgba(0,0,0,0.35)]",
  elevated:
    "border border-white/15 bg-white/80 shadow-[0_20px_60px_rgba(99,102,241,0.08)] backdrop-blur-3xl dark:border-white/10 dark:bg-white/[0.06] dark:shadow-[0_20px_80px_rgba(0,0,0,0.45)]",
  subtle:
    "border border-white/5 bg-white/40 backdrop-blur-xl dark:border-white/[0.04] dark:bg-white/[0.02]",
  dark: "border border-white/[0.08] bg-[#0c101c]/80 shadow-2xl backdrop-blur-3xl",
};

export function GlassPanel({
  className,
  variant = "default",
  padding = "md",
  hover = false,
  children,
  ...props
}: GlassPanelProps) {
  return (
    <motion.div
      whileHover={hover ? { y: -2, transition: { duration: 0.2 } } : undefined}
      className={cn(
        "relative overflow-hidden rounded-2xl",
        variantMap[variant],
        paddingMap[padding],
        className
      )}
      {...props}
    >
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/20 via-transparent to-transparent opacity-60 dark:from-white/[0.04]"
        aria-hidden
      />
      <div className="relative">{children}</div>
    </motion.div>
  );
}
