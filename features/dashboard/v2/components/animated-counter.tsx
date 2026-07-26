"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, animate, useMotionValue, useTransform, motion } from "framer-motion";

type AnimatedCounterProps = {
  value: number;
  duration?: number;
  suffix?: string;
  prefix?: string;
  className?: string;
  decimals?: number;
};

/** Smooth count-up animation triggered when scrolled into view. */
export function AnimatedCounter({
  value,
  duration = 1.4,
  suffix = "",
  prefix = "",
  className,
  decimals = 0,
}: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-40px" });
  const motionValue = useMotionValue(0);
  const rounded = useTransform(motionValue, (v) => {
    const formatted =
      decimals > 0 ? v.toFixed(decimals) : Math.round(v).toLocaleString();
    return `${prefix}${formatted}${suffix}`;
  });
  const [text, setText] = useState(`${prefix}0${suffix}`);

  useEffect(() => {
    if (isInView) {
      animate(motionValue, value, {
        duration,
        ease: [0.22, 1, 0.36, 1],
      });
    }
  }, [isInView, motionValue, value, duration]);

  useEffect(() => {
    return rounded.on("change", (v) => setText(v));
  }, [rounded]);

  return (
    <motion.span ref={ref} className={className}>
      {text}
    </motion.span>
  );
}
