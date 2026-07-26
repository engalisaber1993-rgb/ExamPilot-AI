"use client";

import { useState, useTransition } from "react";
import { User, Bell, Palette, Target, Shield, Globe } from "lucide-react";
import { useTranslations } from "next-intl";
import { PageHeader, GlassCard } from "@/features/shared";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/features/shell";
import { LanguageSelector } from "@/features/i18n";
import {
  updateProfileAction,
  updateStudyGoalsAction,
  updateNotificationPreferencesAction,
  exportUserDataAction,
  resetProgressAction,
} from "@/features/settings/actions/settings.actions";
import type { UserProfile } from "@/types";

type SettingsPageClientProps = {
  userProfile: UserProfile;
  weeklyStudyGoalHours?: number;
  notificationPreferences?: Record<string, boolean>;
};

export function SettingsPageClient({
  userProfile,
  weeklyStudyGoalHours = 12,
  notificationPreferences = {},
}: SettingsPageClientProps) {
  const t = useTranslations("settings");
  const tc = useTranslations("common");
  const ta = useTranslations("auth");
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  const notificationSettings = [
    { id: "daily-reminder", labelKey: "dailyReminder" as const, default: true },
    { id: "streak-alert", labelKey: "streakAlert" as const, default: true },
    { id: "weekly-report", labelKey: "weeklyReport" as const, default: true },
    { id: "mock-exam", labelKey: "mockExamReminder" as const, default: false },
  ];

  function showResult(success: boolean, text: string) {
    setMessage({ type: success ? "success" : "error", text });
    setTimeout(() => setMessage(null), 4000);
  }

  function handleProfileSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateProfileAction(formData);
      showResult(result.success, result.success ? t("profileSaved") : t("saveFailed"));
    });
  }

  function handleGoalsSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateStudyGoalsAction(formData);
      showResult(result.success, result.success ? t("goalsSaved") : t("saveFailed"));
    });
  }

  function handleNotificationsSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData();
    for (const setting of notificationSettings) {
      const input = form.querySelector<HTMLInputElement>(`#${setting.id}`);
      if (input?.checked) {
        formData.set(setting.id, "on");
      }
    }
    startTransition(async () => {
      const result = await updateNotificationPreferencesAction(formData);
      showResult(result.success, result.success ? t("notificationsSaved") : t("saveFailed"));
    });
  }

  function handleExport() {
    startTransition(async () => {
      const result = await exportUserDataAction();
      if (result.success && result.data) {
        const blob = new Blob([result.data], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "exampilot-export.json";
        a.click();
        URL.revokeObjectURL(url);
      }
      showResult(result.success, result.success ? t("dataExported") : t("saveFailed"));
    });
  }

  function handleReset() {
    if (!window.confirm(t("resetConfirm"))) {
      return;
    }
    startTransition(async () => {
      const result = await resetProgressAction();
      showResult(result.success, result.success ? t("progressReset") : t("saveFailed"));
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title={t("title")} description={t("description")} />

      {message && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            message.type === "success"
              ? "border-green-500/30 bg-green-500/10 text-green-400"
              : "border-destructive/30 bg-destructive/10 text-destructive"
          }`}
        >
          {message.text}
        </div>
      )}

      <GlassCard>
        <div className="mb-4 flex items-center gap-2">
          <User className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">{t("profile")}</h3>
        </div>
        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="text-xs text-muted-foreground">
                {ta("fullName")}
              </label>
              <input
                id="name"
                name="name"
                defaultValue={userProfile.name}
                required
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
            <div>
              <label htmlFor="email" className="text-xs text-muted-foreground">
                {ta("email")}
              </label>
              <input
                id="email"
                name="email"
                type="email"
                defaultValue={userProfile.email}
                required
                className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>
          </div>
          <div>
            <label className="text-xs text-muted-foreground">{t("certificationTrack")}</label>
            <input
              defaultValue={userProfile.certification}
              disabled
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm opacity-60"
            />
          </div>
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? tc("saving") : t("saveProfile")}
          </Button>
        </form>
      </GlassCard>

      <GlassCard>
        <div className="mb-4 flex items-center gap-2">
          <Globe className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">{t("languageRegion")}</h3>
        </div>
        <p className="mb-4 text-sm text-muted-foreground">{t("languageDescription")}</p>
        <LanguageSelector />
      </GlassCard>

      <GlassCard>
        <div className="mb-4 flex items-center gap-2">
          <Target className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">{t("studyGoals")}</h3>
        </div>
        <form onSubmit={handleGoalsSubmit} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="weeklyHours" className="text-xs text-muted-foreground">
              {t("weeklyStudyGoal")}
            </label>
            <input
              id="weeklyHours"
              name="weeklyHours"
              type="number"
              min={1}
              max={168}
              defaultValue={weeklyStudyGoalHours}
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div>
            <label htmlFor="examDate" className="text-xs text-muted-foreground">
              {t("examDate")}
            </label>
            <input
              id="examDate"
              name="examDate"
              type="date"
              defaultValue={userProfile.examDate}
              className="mt-1 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? tc("saving") : t("saveGoals")}
            </Button>
          </div>
        </form>
      </GlassCard>

      <GlassCard>
        <div className="mb-4 flex items-center gap-2">
          <Palette className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">{t("appearance")}</h3>
        </div>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium">{t("theme")}</p>
            <p className="text-xs text-muted-foreground">{t("themeDescription")}</p>
          </div>
          <ThemeToggle />
        </div>
      </GlassCard>

      <GlassCard>
        <div className="mb-4 flex items-center gap-2">
          <Bell className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">{t("notifications")}</h3>
        </div>
        <form onSubmit={handleNotificationsSubmit} className="space-y-4">
          {notificationSettings.map((setting, i) => {
            const prefKey = setting.id.replace(/-/g, "");
            const isChecked =
              notificationPreferences[prefKey] ??
              notificationPreferences[setting.id] ??
              setting.default;
            return (
              <div key={setting.id}>
                <div className="flex items-center justify-between">
                  <label htmlFor={setting.id} className="text-sm">
                    {t(setting.labelKey)}
                  </label>
                  <Switch id={setting.id} defaultChecked={isChecked} />
                </div>
                {i < notificationSettings.length - 1 && <Separator className="mt-4" />}
              </div>
            );
          })}
          <Button type="submit" size="sm" disabled={isPending}>
            {isPending ? tc("saving") : t("saveNotifications")}
          </Button>
        </form>
      </GlassCard>

      <GlassCard>
        <div className="mb-4 flex items-center gap-2">
          <Shield className="h-4 w-4 text-primary" />
          <h3 className="font-semibold">{t("dataPrivacy")}</h3>
        </div>
        <p className="text-sm text-muted-foreground">{t("dataPrivacyDescription")}</p>
        <div className="mt-4 flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport} disabled={isPending}>
            {t("exportData")}
          </Button>
          <Button variant="destructive" size="sm" onClick={handleReset} disabled={isPending}>
            {t("resetProgress")}
          </Button>
        </div>
      </GlassCard>
    </div>
  );
}
