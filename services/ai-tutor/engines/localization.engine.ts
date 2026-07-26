/**
 * Enterprise AI Tutor Platform — Localization engine.
 * Multi-language translation orchestration without LLM calls.
 */

import type { ILocalizationEngine } from "@/types/ai-tutor";
import type { EnterpriseQuestion } from "@/types/question-engine";
import { RTL_LANGUAGES } from "@/types/question-engine";

export function createLocalizationEngine(): ILocalizationEngine {
  return {
    translateQuestion(question, targetLanguage) {
      if (targetLanguage === question.originalLanguage || targetLanguage === "en") {
        return question.originalQuestion;
      }

      if (question.localizedQuestion && question.currentLanguage === targetLanguage) {
        return question.localizedQuestion;
      }

      return question.localizedQuestion ?? question.originalQuestion;
    },

    resolveDisplayLanguage(originalLanguage, userLanguage, supportedLanguages) {
      if (userLanguage === originalLanguage) return originalLanguage;

      if (supportedLanguages?.includes(userLanguage)) {
        return userLanguage;
      }

      if (originalLanguage !== "en" && userLanguage !== "en") {
        return userLanguage;
      }

      return userLanguage || "en";
    },
  };
}

export function isRtlLanguage(language: string): boolean {
  return RTL_LANGUAGES.has(language);
}

export const localizationEngine = createLocalizationEngine();
