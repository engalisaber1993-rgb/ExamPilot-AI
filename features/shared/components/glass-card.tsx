import { cn } from "@/lib/utils";

type GlassCardProps = React.HTMLAttributes<HTMLDivElement> & {
  glow?: boolean;
};

/** Reusable glassmorphism surface used across feature pages. */
export function GlassCard({
  className,
  glow = false,
  children,
  ...props
}: GlassCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl border border-white/20 bg-white/60 p-6 shadow-lg backdrop-blur-xl dark:border-white/10 dark:bg-white/5",
        glow && "shadow-primary/10 ring-1 ring-primary/20",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
