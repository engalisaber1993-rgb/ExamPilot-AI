"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";
import { fadeInUp } from "../lib/motion";

type AnimatedGlassCardProps = HTMLMotionProps<"div"> & {
  glow?: boolean;
  delay?: number;
};

/** Glassmorphism card with entrance animation for dashboard sections. */
export function AnimatedGlassCard({
  className,
  glow = false,
  delay = 0,
  children,
  ...props
}: AnimatedGlassCardProps) {
  return (
    <motion.div
      variants={fadeInUp}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-40px" }}
      transition={{ delay }}
      className={cn(
        "rounded-xl border border-white/20 bg-white/60 p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/5",
        glow && "shadow-primary/10 ring-1 ring-primary/20",
        className
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
