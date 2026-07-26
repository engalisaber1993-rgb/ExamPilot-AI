import { getTranslations } from "next-intl/server";

import type { AppLocale } from "@/lib/i18n/config";
import { getBcp47Locale } from "@/lib/i18n/locale-config";

/** Resolve AI response language instruction from user locale. */
export function getAiLanguageInstruction(locale: AppLocale | string): string {
  const definition = getBcp47Locale(locale);
  return `IMPORTANT: Always respond in the user's selected language (${definition}). All explanations, summaries, flashcards, and exam content must be written in this language unless the user explicitly requests another language.`;
}

/** Load localized email strings for transactional emails. */
export async function getEmailMessages(locale: AppLocale | string) {
  const t = await getTranslations({ locale, namespace: "emails" });
  return {
    verifySubject: t("verifySubject"),
    verifyGreeting: (name: string) => t("verifyGreeting", { name }),
    verifyBody: t("verifyBody"),
    verifyButton: t("verifyButton"),
    verifyFooter: t("verifyFooter"),
    resetSubject: t("resetSubject"),
    resetBody: t("resetBody"),
    resetButton: t("resetButton"),
    resetFooter: t("resetFooter"),
    invoiceSubject: t("invoiceSubject"),
    invoiceBody: t("invoiceBody"),
    magicLinkSubject: t("magicLinkSubject"),
    magicLinkBody: t("magicLinkBody"),
  };
}
