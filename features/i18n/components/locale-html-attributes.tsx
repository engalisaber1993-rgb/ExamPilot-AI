"use client";

import { useEffect } from "react";
import { isRtlLocale, LOCALE_STORAGE_KEY, type AppLocale } from "@/lib/i18n/config";

type LocaleHtmlAttributesProps = {
  locale: AppLocale;
};

/** Syncs html lang/dir with the active locale for RTL typography and mirrored layouts. */
export function LocaleHtmlAttributes({ locale }: LocaleHtmlAttributesProps) {
  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isRtlLocale(locale) ? "rtl" : "ltr";

    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored !== locale) {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
    }
  }, [locale]);

  return null;
}
