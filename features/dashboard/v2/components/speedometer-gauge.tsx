"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

type SpeedometerGaugeProps = {
  value: number;
  target?: number;
  size?: number;
  className?: string;
};

/** Semicircle speedometer gauge for pass probability (UWorld-inspired). */
export function SpeedometerGauge({
  value,
  target = 85,
  size = 200,
  className,
}: SpeedometerGaugeProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const centerX = size / 2;
  const centerY = size * 0.58;
  const radius = size * 0.38;
  const strokeWidth = 12;

  const startAngle = -180;
  const endAngle = 0;
  const needleAngle = startAngle + (clamped / 100) * (endAngle - startAngle);

  function polarToCartesian(angleDeg: number, r: number) {
    const rad = (angleDeg * Math.PI) / 180;
    return {
      x: centerX + r * Math.cos(rad),
      y: centerY + r * Math.sin(rad),
    };
  }

  function describeArc(start: number, end: number, r: number) {
    const s = polarToCartesian(start, r);
    const e = polarToCartesian(end, r);
    const largeArc = end - start <= -180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${r} ${r} 0 ${largeArc} 1 ${e.x} ${e.y}`;
  }

  const needleLength = radius - 18;

  const zonePaths = [
    { start: -180, end: -108, color: "#f87171", opacity: 0.35 },
    { start: -108, end: -36, color: "#fbbf24", opacity: 0.35 },
    { start: -36, end: 0, color: "#34d399", opacity: 0.35 },
  ];

  const targetAngle = startAngle + (target / 100) * (endAngle - startAngle);
  const targetPoint = polarToCartesian(targetAngle, radius + 4);

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <div className="relative" style={{ width: size, height: size * 0.62 }}>
        <svg width={size} height={size * 0.62} viewBox={`0 0 ${size} ${size * 0.62}`}>
          {zonePaths.map((zone) => (
            <path
              key={zone.start}
              d={describeArc(zone.start, zone.end, radius)}
              fill="none"
              stroke={zone.color}
              strokeWidth={strokeWidth}
              strokeLinecap="butt"
              opacity={zone.opacity}
            />
          ))}

          <path
            d={describeArc(startAngle, endAngle, radius)}
            fill="none"
            stroke="currentColor"
            strokeWidth={1}
            className="text-white/10"
          />

          <motion.g
            initial={{ rotate: startAngle }}
            animate={{ rotate: needleAngle }}
            style={{ transformOrigin: `${centerX}px ${centerY}px` }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
          >
            <line
              x1={centerX}
              y1={centerY}
              x2={centerX + needleLength}
              y2={centerY}
              stroke="url(#needleGradient)"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </motion.g>
          <circle cx={centerX} cy={centerY} r={6} fill="#818cf8" />
          <circle cx={centerX} cy={centerY} r={3} fill="#0b0f1a" />

          <circle
            cx={targetPoint.x}
            cy={targetPoint.y}
            r={3}
            fill="none"
            stroke="#34d399"
            strokeWidth={2}
          />

          <defs>
            <linearGradient id="needleGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#c084fc" />
            </linearGradient>
          </defs>
        </svg>

        <motion.div
          className="absolute inset-x-0 bottom-0 flex flex-col items-center"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.5 }}
        >
          <span className="text-3xl font-bold tracking-tight text-emerald-400">
            {clamped}%
          </span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
            Pass Probability
          </span>
        </motion.div>
      </div>
      <p className="mt-1 text-center text-xs text-muted-foreground">
        Target: <span className="font-medium text-emerald-400">{target}%+</span>
      </p>
    </div>
  );
}
