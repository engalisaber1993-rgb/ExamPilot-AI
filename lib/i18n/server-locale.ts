import { cookies, headers } from "next/headers";

import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  resolveLocale,
  type AppLocale,
} from "@/lib/i18n/config";
import { detectBrowserLocale, prismaLanguageToLocale } from "@/lib/i18n/detection";
import { auth } from "@/lib/auth";

export async function getServerLocale(): Promise<AppLocale> {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;
  if (cookieLocale) {
    return resolveLocale(cookieLocale);
  }

  try {
    const session = await auth();
    if (session?.user?.language) {
      return prismaLanguageToLocale(session.user.language);
    }
    if (session?.user?.locale) {
      return resolveLocale(session.user.locale);
    }
  } catch {
    // Auth may be unavailable during static generation
  }

  const headerStore = await headers();
  const acceptLanguage = headerStore.get("accept-language");
  return detectBrowserLocale(acceptLanguage);
}

export { LOCALE_COOKIE, LOCALE_STORAGE_KEY };
