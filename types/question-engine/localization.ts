/**
 * Enterprise Question Engine — multi-language and bilingual display types.
 */

import type { TextDirection } from "./enums";

/** Localized text block with direction metadata. */
export type LocalizedText = {
  /** ISO 639-1 language code. */
  language: string;
  text: string;
  direction: TextDirection;
};

/** Localized choice option. */
export type LocalizedChoice = {
  id: string;
  sortOrder: number;
  isCorrect: boolean;
  originalText: string;
  localizedText?: string;
  /** For matching / ordering / drag-drop payloads. */
  metadata?: Record<string, unknown>;
};

/** Bilingual display envelope — original + user-selected language. */
export type BilingualDisplay = {
  /** Original language (always preserved). */
  originalLanguage: string;
  /** User-selected display language. */
  displayLanguage: string;
  /** Primary text in original language. */
  originalText: string;
  /** Translated text in display language (if available). */
  localizedText?: string;
  /** Combined bilingual rendering hint for UI layers. */
  showBilingual: boolean;
  originalDirection: TextDirection;
  displayDirection: TextDirection;
};

/** Language configuration for a question session. */
export type LanguageConfig = {
  originalLanguage: string;
  displayLanguage: string;
  /** When true, show both original and localized side-by-side. */
  bilingualMode: boolean;
  fallbackLanguage?: string;
};

/** RTL language codes commonly used in assessments. */
export const RTL_LANGUAGES = new Set([
  "ar",
  "he",
  "fa",
  "ur",
  "yi",
  "ps",
  "sd",
  "ku",
]);

/** Resolve text direction from ISO 639-1 language code. */
export function resolveTextDirection(language: string): TextDirection {
  return RTL_LANGUAGES.has(language.toLowerCase().slice(0, 2)) ? "rtl" : "ltr";
}
