/**
 * Enterprise Certification Management — core domain entity models.
 */

import type {
  AuditTimestamps,
  EnterpriseMetadata,
  EntityId,
  ExternalResourceRefs,
  LocalizedContent,
  TaxonomyTags,
  VersionInfo,
} from "./common";
import type {
  BloomLevel,
  BlueprintSectionType,
  CertificationDifficulty,
  CertificationStatus,
  LearningPathStepType,
  PrerequisiteType,
  ProviderType,
  SupportedLanguageCode,
} from "./enums";

/** Certification issuing organization (AWS, PMI, CFA Institute, etc.). */
export type Provider = {
  id: EntityId;
  name: string;
  code: string;
  type: ProviderType;
  website?: string;
  logoUrl?: string;
  description?: LocalizedContent;
  status: CertificationStatus;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Program groups related certifications under a provider. */
export type Program = {
  id: EntityId;
  providerId: EntityId;
  certificationId?: EntityId;
  name: LocalizedContent;
  code: string;
  description?: LocalizedContent;
  status: CertificationStatus;
  sortOrder: number;
  estimatedStudyHours?: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Universal certification definition — supports any certification worldwide. */
export type Certification = {
  id: EntityId;
  title: LocalizedContent;
  code: string;
  slug: string;
  providerId: EntityId;
  programId?: EntityId;
  languages: SupportedLanguageCode[];
  examDurationMinutes: number;
  passingScore: number;
  questionCount: number;
  difficulty: CertificationDifficulty;
  officialBlueprintId?: EntityId;
  version: string;
  status: CertificationStatus;
  estimatedStudyHours?: number;
  metadata?: EnterpriseMetadata;
} & TaxonomyTags &
  AuditTimestamps;

/** Knowledge domain within a certification (e.g., Financial Planning & Analysis). */
export type Domain = {
  id: EntityId;
  certificationId: EntityId;
  code: string;
  name: LocalizedContent;
  description?: LocalizedContent;
  sortOrder: number;
  weight: number;
  difficulty: CertificationDifficulty;
  estimatedStudyHours?: number;
  examWeightPercent?: number;
  status: CertificationStatus;
  metadata?: EnterpriseMetadata;
  refs?: ExternalResourceRefs;
} & AuditTimestamps;

/** Topic within a domain (e.g., Budgeting & Forecasting). */
export type Topic = {
  id: EntityId;
  domainId: EntityId;
  certificationId: EntityId;
  code: string;
  name: LocalizedContent;
  description?: LocalizedContent;
  sortOrder: number;
  weight: number;
  difficulty: CertificationDifficulty;
  estimatedStudyHours?: number;
  status: CertificationStatus;
  metadata?: EnterpriseMetadata;
  refs?: ExternalResourceRefs;
} & AuditTimestamps;

/** Chapter groups lessons within a program or certification course structure. */
export type Chapter = {
  id: EntityId;
  certificationId: EntityId;
  programId?: EntityId;
  code: string;
  title: LocalizedContent;
  description?: LocalizedContent;
  sortOrder: number;
  estimatedStudyHours?: number;
  status: CertificationStatus;
  metadata?: EnterpriseMetadata;
  refs?: ExternalResourceRefs;
} & AuditTimestamps;

/** Lesson unit within a chapter or topic. */
export type Lesson = {
  id: EntityId;
  certificationId: EntityId;
  chapterId?: EntityId;
  topicId?: EntityId;
  code: string;
  title: LocalizedContent;
  content?: LocalizedContent;
  summary?: LocalizedContent;
  sortOrder: number;
  durationMinutes?: number;
  contentType?: string;
  difficulty: CertificationDifficulty;
  status: CertificationStatus;
  metadata?: EnterpriseMetadata;
  refs?: ExternalResourceRefs;
} & AuditTimestamps;

/** Structured learning path through certification content. */
export type LearningPathStep = {
  id: EntityId;
  type: LearningPathStepType;
  entityId: EntityId;
  sortOrder: number;
  isRequired: boolean;
  estimatedMinutes?: number;
};

export type LearningPath = {
  id: EntityId;
  certificationId: EntityId;
  name: LocalizedContent;
  description?: LocalizedContent;
  steps: LearningPathStep[];
  estimatedStudyHours: number;
  difficulty: CertificationDifficulty;
  isDefault: boolean;
  status: CertificationStatus;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Section within an official exam blueprint. */
export type ExamBlueprintSection = {
  id: EntityId;
  name: LocalizedContent;
  type: BlueprintSectionType;
  domainId?: EntityId;
  topicId?: EntityId;
  questionCount: number;
  weightPercent: number;
  durationMinutes?: number;
  sortOrder: number;
};

/** Official exam structure and question distribution. */
export type ExamBlueprint = {
  id: EntityId;
  certificationId: EntityId;
  name: LocalizedContent;
  version: string;
  sections: ExamBlueprintSection[];
  totalQuestions: number;
  totalDurationMinutes: number;
  passingScore: number;
  isOfficial: boolean;
  effectiveDate: string;
  expiryDate?: string | null;
  status: CertificationStatus;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Versioned exam specification with official update tracking. */
export type ExamVersion = {
  id: EntityId;
  certificationId: EntityId;
  blueprintId: EntityId;
  version: string;
  effectiveDate: string;
  expiryDate?: string | null;
  changelog?: string;
  updateType: import("./enums").UpdateType;
  isCurrent: boolean;
  metadata?: EnterpriseMetadata;
} & VersionInfo &
  AuditTimestamps;

/** Prerequisite requirement for certification enrollment. */
export type Prerequisite = {
  id: EntityId;
  certificationId: EntityId;
  type: PrerequisiteType;
  requiredCertificationId?: EntityId;
  title: LocalizedContent;
  description?: LocalizedContent;
  minimumHours?: number;
  minimumYears?: number;
  isMandatory: boolean;
  sortOrder: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;

/** Measurable learning outcome aligned to certification objectives. */
export type LearningOutcome = {
  id: EntityId;
  certificationId: EntityId;
  domainId?: EntityId;
  topicId?: EntityId;
  code: string;
  statement: LocalizedContent;
  bloomLevel: BloomLevel;
  sortOrder: number;
  metadata?: EnterpriseMetadata;
} & AuditTimestamps;
