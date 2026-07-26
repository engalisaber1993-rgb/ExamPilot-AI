"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";
import { asJsonValue } from "@/lib/repositories/base/utils";

export type SettingsActionResult = {
  success: boolean;
  message: string;
};

async function getAuthenticatedUserId(): Promise<string | null> {
  const session = await auth();
  return session?.user?.id ?? null;
}

export async function updateProfileAction(formData: FormData): Promise<SettingsActionResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, message: "You must be signed in to update your profile." };
  }

  const name = formData.get("name")?.toString().trim();
  const email = formData.get("email")?.toString().trim();

  if (!name || !email) {
    return { success: false, message: "Name and email are required." };
  }

  try {
    await prisma.user.update({
      where: { id: userId },
      data: { name, email },
    });

    await prisma.profile.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });

    revalidatePath("/settings");
    logger.info("Profile updated", { userId });
    return { success: true, message: "Profile saved successfully." };
  } catch (error) {
    logger.error("Profile update failed", { userId }, error);
    return { success: false, message: "Failed to save profile. Please try again." };
  }
}

export async function updateStudyGoalsAction(formData: FormData): Promise<SettingsActionResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, message: "You must be signed in to update study goals." };
  }

  const examDateStr = formData.get("examDate")?.toString();
  const weeklyHours = formData.get("weeklyHours")?.toString();

  try {
    const examDate = examDateStr ? new Date(examDateStr) : null;

    const existing = await prisma.profile.findUnique({ where: { userId } });
    const metadata = (existing?.metadata as Record<string, unknown> | null) ?? {};
    if (weeklyHours) {
      metadata.weeklyStudyGoalHours = Number(weeklyHours);
    }

    await prisma.profile.upsert({
      where: { userId },
      create: {
        userId,
        examDate,
        metadata: asJsonValue(metadata),
      },
      update: {
        examDate,
        metadata: asJsonValue(metadata),
      },
    });

    revalidatePath("/settings");
    revalidatePath("/");
    logger.info("Study goals updated", { userId });
    return { success: true, message: "Study goals saved successfully." };
  } catch (error) {
    logger.error("Study goals update failed", { userId }, error);
    return { success: false, message: "Failed to save study goals. Please try again." };
  }
}

export async function updateNotificationPreferencesAction(
  formData: FormData
): Promise<SettingsActionResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, message: "You must be signed in to update notifications." };
  }

  const preferences = {
    dailyReminder: formData.get("daily-reminder") === "on",
    streakAlert: formData.get("streak-alert") === "on",
    weeklyReport: formData.get("weekly-report") === "on",
    mockExamReminder: formData.get("mock-exam") === "on",
  };

  try {
    const existing = await prisma.profile.findUnique({ where: { userId } });
    const metadata = (existing?.metadata as Record<string, unknown> | null) ?? {};
    metadata.notificationPreferences = preferences;

    await prisma.profile.upsert({
      where: { userId },
      create: { userId, metadata: asJsonValue(metadata) },
      update: { metadata: asJsonValue(metadata) },
    });

    revalidatePath("/settings");
    logger.info("Notification preferences updated", { userId });
    return { success: true, message: "Notification preferences saved." };
  } catch (error) {
    logger.error("Notification preferences update failed", { userId }, error);
    return { success: false, message: "Failed to save notification preferences." };
  }
}

export async function exportUserDataAction(): Promise<SettingsActionResult & { data?: string }> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, message: "You must be signed in to export data." };
  }

  try {
    const [user, profile, progress, achievements] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId } }),
      prisma.profile.findUnique({ where: { userId } }),
      prisma.progress.findMany({ where: { userId }, take: 1000 }),
      prisma.userAchievement.findMany({ where: { userId }, take: 100 }),
    ]);

    const exportData = JSON.stringify(
      { user: { name: user?.name, email: user?.email }, profile, progress, achievements },
      null,
      2
    );

    logger.info("User data exported", { userId });
    return { success: true, message: "Data exported successfully.", data: exportData };
  } catch (error) {
    logger.error("Data export failed", { userId }, error);
    return { success: false, message: "Failed to export data." };
  }
}

export async function resetProgressAction(): Promise<SettingsActionResult> {
  const userId = await getAuthenticatedUserId();
  if (!userId) {
    return { success: false, message: "You must be signed in to reset progress." };
  }

  try {
    await prisma.$transaction([
      prisma.progress.deleteMany({ where: { userId } }),
      prisma.practiceSession.deleteMany({ where: { userId } }),
      prisma.dailyActivity.deleteMany({ where: { userId } }),
    ]);

    revalidatePath("/");
    revalidatePath("/analytics");
    logger.info("User progress reset", { userId });
    return { success: true, message: "Progress has been reset." };
  } catch (error) {
    logger.error("Progress reset failed", { userId }, error);
    return { success: false, message: "Failed to reset progress." };
  }
}
