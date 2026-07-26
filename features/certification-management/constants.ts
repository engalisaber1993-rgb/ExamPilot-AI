/**
 * Enterprise Certification Management — module constants.
 */

export const CERTIFICATION_MANAGEMENT_MODULE = "certification-management" as const;

export const CERTIFICATION_STATUS_LABELS = {
  draft: "Draft",
  review: "In Review",
  published: "Published",
  deprecated: "Deprecated",
  archived: "Archived",
} as const;

export const PROVIDER_TYPE_LABELS = {
  vendor: "Vendor",
  professional_body: "Professional Body",
  university: "University",
  government: "Government",
  training_provider: "Training Provider",
  industry_association: "Industry Association",
} as const;

export const CERTIFICATION_DIFFICULTY_LABELS = {
  foundational: "Foundational",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
} as const;

export const BLOOM_LEVEL_LABELS = {
  remember: "Remember",
  understand: "Understand",
  apply: "Apply",
  analyze: "Analyze",
  evaluate: "Evaluate",
  create: "Create",
} as const;

export { DEFAULT_CERTIFICATION_CONFIG } from "@/types/certification-management";
