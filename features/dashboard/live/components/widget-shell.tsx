"use client";

import { motion } from "framer-motion";
import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { WidgetDataMap, WidgetIdValue } from "@/types/dashboard";
import { WidgetStatus } from "@/types/dashboard";
import { useWidget } from "../hooks/use-dashboard";
import { GlassPanel } from "../../v2/components/glass-panel";

type WidgetShellProps<TId extends WidgetIdValue> = {
  widgetId: TId;
  title?: string;
  children: (data: WidgetDataMap[TId]) => ReactNode;
  emptyMessage?: string;
  errorMessage?: string;
  className?: string;
  variant?: "default" | "elevated" | "subtle" | "dark";
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
  showRefresh?: boolean;
  showLiveIndicator?: boolean;
};

export function WidgetShell<TId extends WidgetIdValue>({
  widgetId,
  title,
  children,
  emptyMessage = "No data available yet.",
  errorMessage = "Failed to load widget data.",
  className,
  variant = "default",
  padding = "md",
  hover = false,
  showRefresh = true,
  showLiveIndicator = true,
}: WidgetShellProps<TId>) {
  const { data, status, error, isRefreshing, refresh } = useWidget(widgetId);

  const header = (title || showRefresh || showLiveIndicator) && (
    <div className="mb-4 flex items-center justify-between gap-3">
      {title && <h3 className="text-base font-semibold tracking-tight">{title}</h3>}
      <div className="ml-auto flex items-center gap-2">
        {showLiveIndicator && status === WidgetStatus.SUCCESS && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
            Live
          </span>
        )}
        {showRefresh && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 w-7 p-0"
            onClick={() => void refresh()}
            disabled={isRefreshing}
            aria-label="Refresh widget"
          >
            <RefreshCw className={cn("h-3.5 w-3.5", isRefreshing && "animate-spin")} />
          </Button>
        )}
      </div>
    </div>
  );

  if (status === WidgetStatus.LOADING || status === WidgetStatus.IDLE) {
    return (
      <GlassPanel variant={variant} padding={padding} className={className}>
        {header}
        <div className="flex flex-col items-center justify-center gap-3 py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </GlassPanel>
    );
  }

  if (status === WidgetStatus.ERROR) {
    return (
      <GlassPanel variant={variant} padding={padding} className={className}>
        {header}
        <div className="flex flex-col items-center justify-center gap-3 py-12">
          <AlertCircle className="h-8 w-8 text-destructive" />
          <p className="text-sm text-muted-foreground">{error?.message ?? errorMessage}</p>
          {showRefresh && (
            <Button variant="outline" size="sm" onClick={() => void refresh()}>
              Try again
            </Button>
          )}
        </div>
      </GlassPanel>
    );
  }

  if (status === WidgetStatus.EMPTY || !data) {
    return (
      <GlassPanel variant={variant} padding={padding} className={className}>
        {header}
        <div className="flex flex-col items-center justify-center gap-3 py-12">
          <Inbox className="h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm text-muted-foreground">{emptyMessage}</p>
        </div>
      </GlassPanel>
    );
  }

  return (
    <GlassPanel variant={variant} padding={padding} hover={hover} className={className}>
      {header}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {children(data as WidgetDataMap[TId])}
      </motion.div>
    </GlassPanel>
  );
}
