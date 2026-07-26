/**
 * Enterprise i18n configuration — supports unlimited future languages.
 */

export const DEFAULT_LOCALE = "en" as const;

/** BCP-47 locale codes supported at launch. Add new entries here to extend. */
export const SUPPORTED_LOCALES = [
  "en",
  "ar",
  "fr",
  "es",
  "de",
  "it",
  "pt",
  "tr",
  "ur",
  "hi",
  "zh",
  "ja",
  "ko",
  "id",
] as const;

export type AppLocale = (typeof SUPPORTED_LOCALES)[number];

export const LOCALE_COOKIE = "NEXT_LOCALE";
export const LOCALE_STORAGE_KEY = "exampilot-locale";

/** Locales that require right-to-left layout. */
export const RTL_LOCALES = new Set<AppLocale>(["ar", "ur"]);

export function isSupportedLocale(value: string): value is AppLocale {
  return (SUPPORTED_LOCALES as readonly string[]).includes(value);
}

export function isRtlLocale(locale: string): boolean {
  return RTL_LOCALES.has(locale as AppLocale);
}

export function resolveLocale(value: string | null | undefined): AppLocale {
  if (!value) return DEFAULT_LOCALE;
  const normalized = value.toLowerCase().split("-")[0];
  if (isSupportedLocale(normalized)) return normalized;
  return DEFAULT_LOCALE;
}
