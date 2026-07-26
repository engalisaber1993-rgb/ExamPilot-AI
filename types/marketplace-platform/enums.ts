/**
 * Enterprise Marketplace Platform — domain enumerations.
 */

/** Seller / publisher account types. */
export const SellerType = {
  INDIVIDUAL_CREATOR: "individual_creator",
  INSTRUCTOR: "instructor",
  ORGANIZATION: "organization",
  UNIVERSITY: "university",
  TRAINING_CENTER: "training_center",
  OFFICIAL_PROVIDER: "official_provider",
  ENTERPRISE: "enterprise",
} as const;

export type SellerType = (typeof SellerType)[keyof typeof SellerType];

/** Learning product types available in the marketplace. */
export const MarketplaceProductType = {
  CERTIFICATION: "certification",
  COURSE: "course",
  QUESTION_BANK: "question_bank",
  MOCK_EXAM: "mock_exam",
  FLASHCARDS: "flashcards",
  SUMMARY: "summary",
  STUDY_NOTES: "study_notes",
  KNOWLEDGE_MAP: "knowledge_map",
  LEARNING_PATH: "learning_path",
  BOOK: "book",
  PDF: "pdf",
  DOCX: "docx",
  PPT: "ppt",
  TEMPLATE: "template",
  AI_GENERATED_RESOURCE: "ai_generated_resource",
} as const;

export type MarketplaceProductType =
  (typeof MarketplaceProductType)[keyof typeof MarketplaceProductType];

/** Product visibility and access tiers. */
export const ProductVisibility = {
  FREE: "free",
  PREMIUM: "premium",
  SUBSCRIPTION: "subscription",
  ENTERPRISE_LICENSE: "enterprise_license",
  PRIVATE: "private",
  COMMUNITY: "community",
  OFFICIAL: "official",
  VERIFIED: "verified",
} as const;

export type ProductVisibility =
  (typeof ProductVisibility)[keyof typeof ProductVisibility];

/** Product lifecycle status. */
export const ProductStatus = {
  DRAFT: "draft",
  PENDING_REVIEW: "pending_review",
  PUBLISHED: "published",
  ARCHIVED: "archived",
  SUSPENDED: "suspended",
  REJECTED: "rejected",
} as const;

export type ProductStatus = (typeof ProductStatus)[keyof typeof ProductStatus];

/** Review moderation status. */
export const ReviewStatus = {
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  FLAGGED: "flagged",
} as const;

export type ReviewStatus = (typeof ReviewStatus)[keyof typeof ReviewStatus];

/** Seller verification status. */
export const VerificationStatus = {
  PENDING: "pending",
  VERIFIED: "verified",
  REJECTED: "rejected",
  SUSPENDED: "suspended",
} as const;

export type VerificationStatus =
  (typeof VerificationStatus)[keyof typeof VerificationStatus];

/** Moderation queue item status. */
export const ModerationStatus = {
  PENDING: "pending",
  IN_REVIEW: "in_review",
  APPROVED: "approved",
  REJECTED: "rejected",
  ESCALATED: "escalated",
} as const;

export type ModerationStatus =
  (typeof ModerationStatus)[keyof typeof ModerationStatus];

/** Marketplace license types. */
export const MarketplaceLicenseType = {
  INDIVIDUAL: "individual",
  REVENUE_SHARE: "revenue_share",
  ENTERPRISE: "enterprise",
  SUBSCRIPTION: "subscription",
} as const;

export type MarketplaceLicenseType =
  (typeof MarketplaceLicenseType)[keyof typeof MarketplaceLicenseType];

/** Catalog sort / discovery modes. */
export const CatalogSortMode = {
  FEATURED: "featured",
  TOP_RATED: "top_rated",
  TRENDING: "trending",
  RECENTLY_PUBLISHED: "recently_published",
  RECOMMENDED: "recommended",
  BEST_SELLING: "best_selling",
} as const;

export type CatalogSortMode =
  (typeof CatalogSortMode)[keyof typeof CatalogSortMode];

/** Difficulty levels for AI-assigned metadata. */
export const MarketplaceDifficultyLevel = {
  BEGINNER: "beginner",
  INTERMEDIATE: "intermediate",
  ADVANCED: "advanced",
  EXPERT: "expert",
} as const;

export type MarketplaceDifficultyLevel =
  (typeof MarketplaceDifficultyLevel)[keyof typeof MarketplaceDifficultyLevel];

/** Quality score bands. */
export const QualityScoreBand = {
  EXCELLENT: "excellent",
  GOOD: "good",
  FAIR: "fair",
  POOR: "poor",
  UNRATED: "unrated",
} as const;

export type QualityScoreBand =
  (typeof QualityScoreBand)[keyof typeof QualityScoreBand];

/** Supported marketplace currencies. */
export const MarketplaceCurrencyCode = {
  USD: "USD",
  EUR: "EUR",
  GBP: "GBP",
  SAR: "SAR",
  AED: "AED",
} as const;

export type MarketplaceCurrencyCode =
  (typeof MarketplaceCurrencyCode)[keyof typeof MarketplaceCurrencyCode];

/** Marketplace lifecycle events. */
export const MarketplaceEventType = {
  PRODUCT_CREATED: "product.created",
  PRODUCT_PUBLISHED: "product.published",
  PRODUCT_UPDATED: "product.updated",
  PRODUCT_ARCHIVED: "product.archived",
  REVIEW_SUBMITTED: "review.submitted",
  REVIEW_APPROVED: "review.approved",
  PURCHASE_COMPLETED: "purchase.completed",
  LICENSE_ISSUED: "license.issued",
  REVENUE_DISTRIBUTED: "revenue.distributed",
  MODERATION_QUEUED: "moderation.queued",
  MODERATION_RESOLVED: "moderation.resolved",
  VERIFICATION_COMPLETED: "verification.completed",
  DOWNLOAD_RECORDED: "download.recorded",
} as const;

export type MarketplaceEventType =
  (typeof MarketplaceEventType)[keyof typeof MarketplaceEventType];

/** AI enrichment job types — contracts only, no implementation. */
export const AiEnrichmentType = {
  METADATA: "metadata",
  CATEGORIZATION: "categorization",
  KEYWORDS: "keywords",
  DIFFICULTY: "difficulty",
  QUALITY_SCORE: "quality_score",
  TRANSLATION: "translation",
  QUESTION_GENERATION: "question_generation",
  FLASHCARDS: "flashcards",
  SUMMARY: "summary",
  KNOWLEDGE_GRAPH: "knowledge_graph",
} as const;

export type AiEnrichmentType =
  (typeof AiEnrichmentType)[keyof typeof AiEnrichmentType];
