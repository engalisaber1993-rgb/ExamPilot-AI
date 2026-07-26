import Link from "next/link";
import { GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { ROUTES } from "@/constants/routes";

type LogoProps = {
  className?: string;
  showText?: boolean;
};

export function Logo({ className, showText = true }: LogoProps) {
  return (
    <Link
      href={ROUTES.landing}
      className={cn("group flex items-center gap-2.5", className)}
      aria-label="ExamPilot AI home"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 shadow-lg shadow-indigo-500/25 transition-transform group-hover:scale-105">
        <GraduationCap className="h-5 w-5 text-white" strokeWidth={2.25} />
        <span className="absolute inset-0 rounded-xl bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
      </span>
      {showText ? (
        <span className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-tight">ExamPilot</span>
          <span className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
            AI
          </span>
        </span>
      ) : null}
    </Link>
  );
}
