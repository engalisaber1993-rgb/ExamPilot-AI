"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type MetricSpeedometerProps = {
  value: number;
  target?: number;
  className?: string;
};

export function MetricSpeedometer({
  value,
  target = 85,
  className,
}: MetricSpeedometerProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const size = 240;
  const centerX = size / 2;
  const centerY = size * 0.55;
  const radius = size * 0.36;
  const strokeWidth = 14;

  const startAngle = -180;
  const endAngle = 0;
  const needleAngle = startAngle + (clamped / 100) * (endAngle - startAngle);

  function polar(angleDeg: number, r: number) {
    const rad = (angleDeg * Math.PI) / 180;
    return { x: centerX + r * Math.cos(rad), y: centerY + r * Math.sin(rad) };
  }

  function arc(start: number, end: number, r: number) {
    const s = polar(start, r);
    const e = polar(end, r);
    const large = end - start <= -180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${large} 1 ${e.x} ${e.y}`;
  }

  const zones = [
    { start: -180, end: -108, color: "#fb7185" },
    { start: -108, end: -36, color: "#fbbf24" },
    { start: -36, end: 0, color: "#34d399" },
  ];

  const needleLen = radius - 22;
  const targetAngle = startAngle + (target / 100) * (endAngle - startAngle);
  const targetPt = polar(targetAngle, radius + 6);

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative" style={{ width: size, height: size * 0.58 }}>
        <svg width={size} height={size * 0.58} viewBox={`0 0 ${size} ${size * 0.58}`}>
          {zones.map((z) => (
            <path
              key={z.start}
              d={arc(z.start, z.end, radius)}
              fill="none"
              stroke={z.color}
              strokeWidth={strokeWidth}
              opacity={0.28}
              strokeLinecap="butt"
            />
          ))}
          <motion.g
            initial={{ rotate: startAngle }}
            animate={{ rotate: needleAngle }}
            style={{ transformOrigin: `${centerX}px ${centerY}px` }}
            transition={{ duration: 1.6, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
          >
            <line
              x1={centerX}
              y1={centerY}
              x2={centerX + needleLen}
              y2={centerY}
              stroke="url(#needleGrad)"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </motion.g>
          <circle cx={centerX} cy={centerY} r={5} fill="#818cf8" />
          <circle cx={centerX} cy={centerY} r={2.5} fill="#0b0f1a" />
          <circle
            cx={targetPt.x}
            cy={targetPt.y}
            r={3}
            fill="none"
            stroke="#34d399"
            strokeWidth={2}
          />
          <defs>
            <linearGradient id="needleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e0e7ff" />
              <stop offset="100%" stopColor="#c4b5fd" />
            </linearGradient>
          </defs>
        </svg>
        <motion.div
          className="absolute inset-x-0 bottom-0 flex flex-col items-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <span className="text-4xl font-semibold tracking-tight tabular-nums text-emerald-400">
            {clamped}%
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
            pass probability
          </span>
        </motion.div>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Target <span className="font-medium text-emerald-400">{target}%+</span>
      </p>
    </div>
  );
}
