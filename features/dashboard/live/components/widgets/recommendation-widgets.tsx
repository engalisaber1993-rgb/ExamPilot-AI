"use client";

import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  Lightbulb,
  Sparkles,
  BookOpen,
  Video,
  MessageSquare,
  Upload,
  Bell,
  Megaphone,
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { WidgetId } from "@/types/dashboard/enums";
import type {
  AICoachWidgetData,
  RecommendedResourcesWidgetData,
  RecommendedVideosWidgetData,
  RecommendedCommunityWidgetData,
  LatestUploadsWidgetData,
  OfficialUpdatesWidgetData,
  NotificationsWidgetData,
} from "@/types/dashboard";
import { WidgetShell } from "../widget-shell";
import { staggerContainer, staggerItem } from "../../../lib/motion";

const priorityStyle = {
  critical: { badge: "bg-rose-500/15 text-rose-400", icon: AlertTriangle },
  high: { badge: "bg-rose-500/15 text-rose-400", icon: AlertTriangle },
  medium: { badge: "bg-amber-500/15 text-amber-400", icon: Lightbulb },
  low: { badge: "bg-indigo-500/15 text-indigo-300", icon: Sparkles },
};

export function AICoachWidget() {
  return (
    <WidgetShell widgetId={WidgetId.AI_COACH} title="AI Coach Recommendations" variant="elevated" hover className="h-full" emptyMessage="No recommendations yet.">
      {(data: AICoachWidgetData) => (
        <div>
          {data.insight && (
            <p className="mb-4 text-sm text-muted-foreground">{data.insight}</p>
          )}
          <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="space-y-3">
            {data.recommendations.map((rec) => {
              const style = priorityStyle[rec.priority] ?? priorityStyle.medium;
              const Icon = style.icon;
              return (
                <motion.div key={rec.id} variants={staggerItem} className="group rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                  <div className="flex gap-3">
                    <div className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg", style.badge)}>
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold">{rec.title}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{rec.description}</p>
                      {rec.actionRoute && (
                        <Link href={rec.actionRoute} className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-indigo-400">
                          {rec.actionLabel ?? "View"}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      )}
    </WidgetShell>
  );
}

export function RecommendedResourcesWidget() {
  return (
    <WidgetShell widgetId={WidgetId.RECOMMENDED_RESOURCES} title="Recommended Resources" emptyMessage="No resources recommended.">
      {(data: RecommendedResourcesWidgetData) => (
        <div className="space-y-2">
          {data.resources.map((r) => (
            <div key={r.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <BookOpen className="h-4 w-4 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{r.title}</p>
                <p className="text-xs text-muted-foreground">{r.topic}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </WidgetShell>
  );
}

export function RecommendedVideosWidget() {
  return (
    <WidgetShell widgetId={WidgetId.RECOMMENDED_VIDEOS} title="Recommended Videos" emptyMessage="No videos recommended.">
      {(data: RecommendedVideosWidgetData) => (
        <div className="space-y-2">
          {data.videos.map((v) => (
            <div key={v.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <Video className="h-4 w-4 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{v.title}</p>
                <p className="text-xs text-muted-foreground">{v.duration}m · {v.topic}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </WidgetShell>
  );
}

export function RecommendedCommunityWidget() {
  return (
    <WidgetShell widgetId={WidgetId.RECOMMENDED_COMMUNITY} title="Community Posts" emptyMessage="No community posts.">
      {(data: RecommendedCommunityWidgetData) => (
        <div className="space-y-3">
          {data.posts.map((post) => (
            <div key={post.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="flex items-start gap-2">
                <MessageSquare className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                <div>
                  <p className="text-sm font-medium">{post.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{post.excerpt}</p>
                  <p className="mt-2 text-[10px] text-muted-foreground">
                    {post.author} · {post.likes} likes · {post.replies} replies
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </WidgetShell>
  );
}

export function LatestUploadsWidget() {
  return (
    <WidgetShell widgetId={WidgetId.LATEST_UPLOADS} title="Latest Uploaded Resources" emptyMessage="No uploads yet.">
      {(data: LatestUploadsWidgetData) => (
        <div className="space-y-2">
          {data.uploads.map((u) => (
            <div key={u.id} className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <Upload className="h-4 w-4 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{u.filename}</p>
                <p className="text-xs text-muted-foreground">{u.status} · {u.type}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </WidgetShell>
  );
}

export function OfficialUpdatesWidget() {
  return (
    <WidgetShell widgetId={WidgetId.OFFICIAL_UPDATES} title="Latest Official Updates">
      {(data: OfficialUpdatesWidgetData) => (
        <div className="space-y-3">
          {data.updates.map((u) => (
            <div key={u.id} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="flex items-start gap-2">
                <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-indigo-400" />
                <div>
                  <p className="text-sm font-medium">{u.title}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{u.summary}</p>
                  <p className="mt-1 text-[10px] uppercase tracking-wider text-muted-foreground">{u.category}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </WidgetShell>
  );
}

export function NotificationsWidget() {
  return (
    <WidgetShell widgetId={WidgetId.NOTIFICATIONS} title="Notifications" emptyMessage="No notifications.">
      {(data: NotificationsWidgetData) => (
        <div className="space-y-2">
          {data.unreadCount > 0 && (
            <p className="text-xs font-medium text-indigo-400">{data.unreadCount} unread</p>
          )}
          {data.notifications.map((n) => (
            <div key={n.id} className={cn("flex items-start gap-3 rounded-xl border p-3", n.read ? "border-white/[0.04] bg-white/[0.01]" : "border-indigo-500/10 bg-indigo-500/5")}>
              <Bell className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-sm font-medium">{n.title}</p>
                <p className="text-xs text-muted-foreground">{n.message}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </WidgetShell>
  );
}
