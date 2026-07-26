"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db/prisma";
import { logger } from "@/lib/observability/logger";
import {
  LOCALE_COOKIE,
  resolveLocale,
  type AppLocale,
} from "@/lib/i18n/config";
import { localeToPrismaLanguage } from "@/lib/i18n/detection";
import { getBcp47Locale } from "@/lib/i18n/locale-config";

export type LocaleActionResult = {
  success: boolean;
  message: string;
  locale?: AppLocale;
};

export async function updateLocaleAction(locale: string): Promise<LocaleActionResult> {
  const resolved = resolveLocale(locale);

  try {
    const cookieStore = await cookies();
    cookieStore.set(LOCALE_COOKIE, resolved, {
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
      sameSite: "lax",
    });

    const session = await auth();
    if (session?.user?.id) {
      await prisma.profile.upsert({
        where: { userId: session.user.id },
        create: {
          userId: session.user.id,
          language: localeToPrismaLanguage(resolved) as "EN",
          locale: getBcp47Locale(resolved),
        },
        update: {
          language: localeToPrismaLanguage(resolved) as "EN",
          locale: getBcp47Locale(resolved),
        },
      });
    }

    revalidatePath("/", "layout");
    logger.info("Locale updated", { locale: resolved, userId: session?.user?.id });

    return {
      success: true,
      message: "Language preference saved.",
      locale: resolved,
    };
  } catch (error) {
    logger.error("Locale update failed", { locale: resolved }, error);
    return { success: false, message: "Failed to save language preference." };
  }
}

export async function getPersistedLocaleAction(): Promise<AppLocale> {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  if (cookieLocale) return resolveLocale(cookieLocale);

  try {
    const session = await auth();
    if (session?.user?.locale) {
      return resolveLocale(session.user.locale);
    }
    if (session?.user?.language) {
      const { prismaLanguageToLocale } = await import("@/lib/i18n/detection");
      return prismaLanguageToLocale(session.user.language);
    }
  } catch {
    // ignore
  }

  return resolveLocale(null);
}
