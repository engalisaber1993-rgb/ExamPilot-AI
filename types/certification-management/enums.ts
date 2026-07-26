/**
 * Enterprise Certification Management — domain enumerations.
 */

/** Lifecycle status for certification content entities. */
export const CertificationStatus = {
  DRAFT: "draft",
  REVIEW: "review",
  PUBLISHED: "published",
  DEPRECATED: "deprecated",
  ARCHIVED: "archived",
} as const;

export type CertificationStatus =
  (typeof CertificationStatus)[keyof typeof CertificationStatus];

/** Provider organization classification. */
export const ProviderType = {
  VENDOR: "vendor",
  PROFESSIONAL_BODY: "professional_body",
  UNIVERSITY: "university",
  GOVERNMENT: "government",
  TRAINING_PROVIDER: "training_provider",
  INDUSTRY_ASSOCIATION: "industry_association",
} as const;

export type ProviderType = (typeof ProviderType)[keyof typeof ProviderType];

/** Content difficulty scale aligned across certification hierarchy. */
export const CertificationDifficulty = {
  FOUNDATIONAL: "foundational",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
  EXPERT: "expert",
} as const;

export type CertificationDifficulty =
  (typeof CertificationDifficulty)[keyof typeof CertificationDifficulty];

/** Prerequisite requirement classification. */
export const PrerequisiteType = {
  CERTIFICATION: "certification",
  EXPERIENCE: "experience",
  EDUCATION: "education",
  TRAINING: "training",
  MEMBERSHIP: "membership",
} as const;

export type PrerequisiteType =
  (typeof PrerequisiteType)[keyof typeof PrerequisiteType];

/** Bloom's taxonomy level for learning outcomes. */
export const BloomLevel = {
  REMEMBER: "remember",
  UNDERSTAND: "understand",
  APPLY: "apply",
  ANALYZE: "analyze",
  EVALUATE: "evaluate",
  CREATE: "create",
} as const;

export type BloomLevel = (typeof BloomLevel)[keyof typeof BloomLevel];

/** Text reading direction for language support. */
export const TextDirection = {
  LTR: "ltr",
  RTL: "rtl",
} as const;

export type TextDirection = (typeof TextDirection)[keyof typeof TextDirection];

/** Learning path step type within a certification journey. */
export const LearningPathStepType = {
  DOMAIN: "domain",
  TOPIC: "topic",
  LESSON: "lesson",
  CHAPTER: "chapter",
  ASSESSMENT: "assessment",
  MOCK_EXAM: "mock_exam",
  REVIEW: "review",
} as const;

export type LearningPathStepType =
  (typeof LearningPathStepType)[keyof typeof LearningPathStepType];

/** Exam blueprint section question distribution strategy. */
export const BlueprintSectionType = {
  DOMAIN: "domain",
  TOPIC: "topic",
  CASE_STUDY: "case_study",
  PERFORMANCE_BASED: "performance_based",
  MIXED: "mixed",
} as const;

export type BlueprintSectionType =
  (typeof BlueprintSectionType)[keyof typeof BlueprintSectionType];

/** Official update classification for version tracking. */
export const UpdateType = {
  MAJOR: "major",
  MINOR: "minor",
  PATCH: "patch",
  BLUEPRINT: "blueprint",
  LOCALIZATION: "localization",
} as const;

export type UpdateType = (typeof UpdateType)[keyof typeof UpdateType];

/** ISO 639-1 language codes supported by the platform. */
export const SupportedLanguageCode = {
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
} as const;

export type SupportedLanguageCode =
  (typeof SupportedLanguageCode)[keyof typeof SupportedLanguageCode];
