import { DEFAULT_LOCALE, SUPPORTED_LOCALES, isSupportedLocale, type AppLocale } from "./config";

const BROWSER_LOCALE_MAP: Record<string, AppLocale> = {
  en: "en",
  "en-us": "en",
  "en-gb": "en",
  ar: "ar",
  "ar-sa": "ar",
  "ar-ae": "ar",
  fr: "fr",
  "fr-fr": "fr",
  es: "es",
  "es-es": "es",
  "es-mx": "es",
  de: "de",
  "de-de": "de",
  it: "it",
  "it-it": "it",
  pt: "pt",
  "pt-br": "pt",
  "pt-pt": "pt",
  tr: "tr",
  "tr-tr": "tr",
  ur: "ur",
  "ur-pk": "ur",
  hi: "hi",
  "hi-in": "hi",
  zh: "zh",
  "zh-cn": "zh",
  "zh-hans": "zh",
  ja: "ja",
  "ja-jp": "ja",
  ko: "ko",
  "ko-kr": "ko",
  id: "id",
  "id-id": "id",
};

/**
 * Detect preferred locale from Accept-Language header or navigator.languages.
 */
export function detectBrowserLocale(
  acceptLanguageHeader?: string | null
): AppLocale {
  if (acceptLanguageHeader) {
    const candidates = acceptLanguageHeader
      .split(",")
      .map((part) => part.split(";")[0]?.trim().toLowerCase())
      .filter(Boolean);

    for (const candidate of candidates) {
      if (BROWSER_LOCALE_MAP[candidate]) {
        return BROWSER_LOCALE_MAP[candidate];
      }
      const base = candidate.split("-")[0];
      if (base && isSupportedLocale(base)) {
        return base;
      }
    }
  }

  if (typeof navigator !== "undefined" && navigator.languages?.length) {
    for (const lang of navigator.languages) {
      const normalized = lang.toLowerCase();
      if (BROWSER_LOCALE_MAP[normalized]) {
        return BROWSER_LOCALE_MAP[normalized];
      }
      const base = normalized.split("-")[0];
      if (base && isSupportedLocale(base)) {
        return base;
      }
    }
  }

  return DEFAULT_LOCALE;
}

/** Map Prisma Language enum to app locale. */
export function prismaLanguageToLocale(language: string | null | undefined): AppLocale {
  const map: Record<string, AppLocale> = {
    EN: "en",
    AR: "ar",
    FR: "fr",
    ES: "es",
    DE: "de",
    PT: "pt",
    IT: "it",
    JA: "ja",
    KO: "ko",
    ZH: "zh",
  };
  if (language && map[language]) return map[language];
  return DEFAULT_LOCALE;
}

/** Map app locale to Prisma Language enum (fallback EN for unmapped locales). */
export function localeToPrismaLanguage(locale: AppLocale): string {
  const map: Partial<Record<AppLocale, string>> = {
    en: "EN",
    ar: "AR",
    fr: "FR",
    es: "ES",
    de: "DE",
    pt: "PT",
    it: "IT",
    ja: "JA",
    ko: "KO",
    zh: "ZH",
  };
  return map[locale] ?? "EN";
}

export { SUPPORTED_LOCALES };
