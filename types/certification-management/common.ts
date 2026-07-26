/**
 * Enterprise Certification Management — shared value objects and base types.
 */

import type { SupportedLanguageCode, TextDirection } from "./enums";

/** Opaque entity identifier. */
export type EntityId = string;

/** ISO 8601 timestamp string. */
export type IsoTimestamp = string;

/** Localized text map keyed by language code. */
export type LocalizedText = Partial<Record<SupportedLanguageCode, string>>;

/** Enterprise metadata bag for extensibility without schema changes. */
export type EnterpriseMetadata = Record<string, unknown>;

/** Audit timestamps present on all persisted entities. */
export type AuditTimestamps = {
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
  deletedAt?: IsoTimestamp | null;
};

/** Localized content block with fallback locale. */
export type LocalizedContent = {
  defaultLocale: SupportedLanguageCode;
  translations: LocalizedText;
};

/** Resolve localized text with fallback chain. */
export type LocalizedField = {
  value: string;
  locale: SupportedLanguageCode;
};

/** Tag and keyword collections for search and filtering. */
export type TaxonomyTags = {
  tags: string[];
  keywords: string[];
};

/** Version tracking metadata. */
export type VersionInfo = {
  version: string;
  effectiveDate: IsoTimestamp;
  expiryDate?: IsoTimestamp | null;
  changelog?: string;
  updateType?: import("./enums").UpdateType;
};

/** External resource references — owned by other engines, linked by ID only. */
export type ExternalResourceRefs = {
  questionIds: EntityId[];
  flashcardIds: EntityId[];
  resourceIds: EntityId[];
  mockExamIds: EntityId[];
  workflowTemplateId?: EntityId;
  aiTutorConfigId?: EntityId;
};

/** Language entity definition. */
export type Language = {
  id: EntityId;
  code: SupportedLanguageCode;
  name: string;
  nativeName: string;
  direction: TextDirection;
  isActive: boolean;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;
