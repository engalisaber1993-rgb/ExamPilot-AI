/**
 * Enterprise Certification Management — entity factory.
 * Creates strongly-typed domain entities with validation defaults.
 */

import type {
  Certification,
  CertificationFactoryInput,
  Chapter,
  Domain,
  ExamBlueprint,
  ExamVersion,
  Language,
  LearningOutcome,
  LearningPath,
  Lesson,
  LocalizedContent,
  Prerequisite,
  Program,
  Provider,
  SupportedLanguageCode,
  Topic,
} from "@/types/certification-management";
import {
  CertificationDifficulty,
  CertificationStatus,
  SupportedLanguageCode as LangCode,
  TextDirection,
  UpdateType,
} from "@/types/certification-management";

import { generateEntityId, nowIso, slugify } from "../utils/certification.utils";

function localizedText(
  value: string,
  locale: SupportedLanguageCode = LangCode.EN
): LocalizedContent {
  return {
    defaultLocale: locale,
    translations: { [locale]: value },
  };
}

export function createProvider(
  input: Omit<Provider, "id" | "createdAt" | "updatedAt">
): Provider {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createProgram(
  input: Omit<Program, "id" | "createdAt" | "updatedAt">
): Program {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createCertificationFromInput(
  input: CertificationFactoryInput
): Certification {
  const now = nowIso();
  return {
    id: generateEntityId(),
    title: localizedText(input.title),
    code: input.code.toUpperCase(),
    slug: slugify(input.code),
    providerId: input.providerId,
    languages: input.languages ?? [LangCode.EN],
    examDurationMinutes: input.examDurationMinutes ?? 180,
    passingScore: input.passingScore ?? 70,
    questionCount: input.questionCount ?? 100,
    difficulty: input.difficulty ?? CertificationDifficulty.INTERMEDIATE,
    version: "1.0.0",
    status: CertificationStatus.DRAFT,
    tags: [],
    keywords: [],
    createdAt: now,
    updatedAt: now,
  };
}

export function createCertification(
  input: Omit<Certification, "id" | "createdAt" | "updatedAt">
): Certification {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    slug: input.slug || slugify(input.code),
    code: input.code.toUpperCase(),
    tags: input.tags ?? [],
    keywords: input.keywords ?? [],
    createdAt: now,
    updatedAt: now,
  };
}

export function createDomain(
  input: Omit<Domain, "id" | "createdAt" | "updatedAt">
): Domain {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createTopic(
  input: Omit<Topic, "id" | "createdAt" | "updatedAt">
): Topic {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createChapter(
  input: Omit<Chapter, "id" | "createdAt" | "updatedAt">
): Chapter {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createLesson(
  input: Omit<Lesson, "id" | "createdAt" | "updatedAt">
): Lesson {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createLearningPath(
  input: Omit<LearningPath, "id" | "createdAt" | "updatedAt">
): LearningPath {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createExamBlueprint(
  input: Omit<ExamBlueprint, "id" | "createdAt" | "updatedAt">
): ExamBlueprint {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createExamVersion(
  input: Omit<ExamVersion, "id" | "createdAt" | "updatedAt">
): ExamVersion {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    updateType: input.updateType ?? UpdateType.MINOR,
    createdAt: now,
    updatedAt: now,
  };
}

export function createLanguage(
  input: Omit<Language, "id" | "createdAt" | "updatedAt">
): Language {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createPrerequisite(
  input: Omit<Prerequisite, "id" | "createdAt" | "updatedAt">
): Prerequisite {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

export function createLearningOutcome(
  input: Omit<LearningOutcome, "id" | "createdAt" | "updatedAt">
): LearningOutcome {
  const now = nowIso();
  return {
    ...input,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  };
}

/** Default platform languages seeded on store initialization. */
export function createDefaultLanguages(): Language[] {
  const now = nowIso();
  const defs: Array<Omit<Language, "id" | "createdAt" | "updatedAt">> = [
    { code: LangCode.EN, name: "English", nativeName: "English", direction: TextDirection.LTR, isActive: true },
    { code: LangCode.AR, name: "Arabic", nativeName: "العربية", direction: TextDirection.RTL, isActive: true },
    { code: LangCode.FR, name: "French", nativeName: "Français", direction: TextDirection.LTR, isActive: true },
    { code: LangCode.ES, name: "Spanish", nativeName: "Español", direction: TextDirection.LTR, isActive: true },
    { code: LangCode.DE, name: "German", nativeName: "Deutsch", direction: TextDirection.LTR, isActive: true },
    { code: LangCode.PT, name: "Portuguese", nativeName: "Português", direction: TextDirection.LTR, isActive: true },
    { code: LangCode.IT, name: "Italian", nativeName: "Italiano", direction: TextDirection.LTR, isActive: true },
    { code: LangCode.JA, name: "Japanese", nativeName: "日本語", direction: TextDirection.LTR, isActive: true },
    { code: LangCode.KO, name: "Korean", nativeName: "한국어", direction: TextDirection.LTR, isActive: true },
    { code: LangCode.ZH, name: "Chinese", nativeName: "中文", direction: TextDirection.LTR, isActive: true },
  ];

  return defs.map((def) => ({
    ...def,
    id: generateEntityId(),
    createdAt: now,
    updatedAt: now,
  }));
}
