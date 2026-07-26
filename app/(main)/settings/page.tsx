import { auth } from "@/lib/auth";
import { dashboardRepository } from "@/lib/repositories/dashboard/dashboard.repository";
import { prisma } from "@/lib/db/prisma";
import { SettingsPageClient } from "@/features/settings/components/settings-page-client";

export default async function SettingsPage() {
  const session = await auth();
  const userProfile = await dashboardRepository.getUserProfile();

  let weeklyStudyGoalHours = 12;
  let notificationPreferences: Record<string, boolean> = {};

  if (session?.user?.id) {
    const profile = await prisma.profile.findUnique({
      where: { userId: session.user.id },
    });
    const metadata = (profile?.metadata as Record<string, unknown> | null) ?? {};
    if (typeof metadata.weeklyStudyGoalHours === "number") {
      weeklyStudyGoalHours = metadata.weeklyStudyGoalHours;
    }
    if (metadata.notificationPreferences && typeof metadata.notificationPreferences === "object") {
      notificationPreferences = metadata.notificationPreferences as Record<string, boolean>;
    }
  }

  return (
    <SettingsPageClient
      userProfile={userProfile}
      weeklyStudyGoalHours={weeklyStudyGoalHours}
      notificationPreferences={notificationPreferences}
    />
  );
}
