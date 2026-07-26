import type { AppLocale } from "./config";

export type LocaleDefinition = {
  code: AppLocale;
  /** ISO 639-1 + region for Intl APIs. */
  bcp47: string;
  flag: string;
  nativeName: string;
  englishName: string;
  /** Prisma Language enum value, when applicable. */
  prismaLanguage?: string;
};

/**
 * Locale metadata for the language selector and SEO.
 * Extend this record to add new languages without code changes elsewhere.
 */
export const LOCALE_DEFINITIONS: Record<AppLocale, LocaleDefinition> = {
  en: {
    code: "en",
    bcp47: "en-US",
    flag: "🇺🇸",
    nativeName: "English",
    englishName: "English",
    prismaLanguage: "EN",
  },
  ar: {
    code: "ar",
    bcp47: "ar-SA",
    flag: "🇸🇦",
    nativeName: "العربية",
    englishName: "Arabic",
    prismaLanguage: "AR",
  },
  fr: {
    code: "fr",
    bcp47: "fr-FR",
    flag: "🇫🇷",
    nativeName: "Français",
    englishName: "French",
    prismaLanguage: "FR",
  },
  es: {
    code: "es",
    bcp47: "es-ES",
    flag: "🇪🇸",
    nativeName: "Español",
    englishName: "Spanish",
    prismaLanguage: "ES",
  },
  de: {
    code: "de",
    bcp47: "de-DE",
    flag: "🇩🇪",
    nativeName: "Deutsch",
    englishName: "German",
    prismaLanguage: "DE",
  },
  it: {
    code: "it",
    bcp47: "it-IT",
    flag: "🇮🇹",
    nativeName: "Italiano",
    englishName: "Italian",
    prismaLanguage: "IT",
  },
  pt: {
    code: "pt",
    bcp47: "pt-BR",
    flag: "🇧🇷",
    nativeName: "Português",
    englishName: "Portuguese",
    prismaLanguage: "PT",
  },
  tr: {
    code: "tr",
    bcp47: "tr-TR",
    flag: "🇹🇷",
    nativeName: "Türkçe",
    englishName: "Turkish",
  },
  ur: {
    code: "ur",
    bcp47: "ur-PK",
    flag: "🇵🇰",
    nativeName: "اردو",
    englishName: "Urdu",
  },
  hi: {
    code: "hi",
    bcp47: "hi-IN",
    flag: "🇮🇳",
    nativeName: "हिन्दी",
    englishName: "Hindi",
  },
  zh: {
    code: "zh",
    bcp47: "zh-CN",
    flag: "🇨🇳",
    nativeName: "中文",
    englishName: "Chinese (Simplified)",
    prismaLanguage: "ZH",
  },
  ja: {
    code: "ja",
    bcp47: "ja-JP",
    flag: "🇯🇵",
    nativeName: "日本語",
    englishName: "Japanese",
    prismaLanguage: "JA",
  },
  ko: {
    code: "ko",
    bcp47: "ko-KR",
    flag: "🇰🇷",
    nativeName: "한국어",
    englishName: "Korean",
    prismaLanguage: "KO",
  },
  id: {
    code: "id",
    bcp47: "id-ID",
    flag: "🇮🇩",
    nativeName: "Bahasa Indonesia",
    englishName: "Indonesian",
  },
};

export const LOCALE_LIST = Object.values(LOCALE_DEFINITIONS);

export function getLocaleDefinition(locale: string): LocaleDefinition {
  return LOCALE_DEFINITIONS[locale as AppLocale] ?? LOCALE_DEFINITIONS.en;
}

export function getBcp47Locale(locale: string): string {
  return getLocaleDefinition(locale).bcp47;
}
