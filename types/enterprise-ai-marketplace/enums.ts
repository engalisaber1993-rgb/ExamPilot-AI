/**
 * Enterprise AI Marketplace — domain enumerations.
 */

/** Supported marketplace product kinds. */
export const EamProductKind = {
  COURSE: "course",
  PDF_BOOK: "pdf_book",
  STUDY_GUIDE: "study_guide",
  NOTES: "notes",
  FLASHCARDS: "flashcards",
  QUESTION_BANK: "question_bank",
  MOCK_EXAM: "mock_exam",
  AI_TUTOR: "ai_tutor",
  AI_MENTOR: "ai_mentor",
  AI_COACH: "ai_coach",
  STUDY_PLAN: "study_plan",
  PROMPT_PACK: "prompt_pack",
  CERTIFICATION_BUNDLE: "certification_bundle",
  TEMPLATE: "template",
  VIDEO_COURSE: "video_course",
  AUDIO_LESSON: "audio_lesson",
  COMMUNITY_COLLECTION: "community_collection",
} as const;

export type EamProductKind = (typeof EamProductKind)[keyof typeof EamProductKind];

/** Seller account types. */
export const EamSellerKind = {
  STUDENT: "student",
  INSTRUCTOR: "instructor",
  TRAINING_CENTER: "training_center",
  UNIVERSITY: "university",
  ENTERPRISE: "enterprise",
  PUBLISHER: "publisher",
  OFFICIAL_EXAMPILOT: "official_exampilot",
} as const;

export type EamSellerKind = (typeof EamSellerKind)[keyof typeof EamSellerKind];

/** Monetization / pricing models. */
export const EamPricingModel = {
  FREE: "free",
  PAID: "paid",
  SUBSCRIPTION: "subscription",
  ONE_TIME: "one_time",
  RENTAL: "rental",
  BUNDLE: "bundle",
  ENTERPRISE_LICENSE: "enterprise_license",
} as const;

export type EamPricingModel = (typeof EamPricingModel)[keyof typeof EamPricingModel];

/** Listing lifecycle status. */
export const EamListingStatus = {
  DRAFT: "draft",
  PENDING_REVIEW: "pending_review",
  APPROVED: "approved",
  PUBLISHED: "published",
  REJECTED: "rejected",
  SUSPENDED: "suspended",
  ARCHIVED: "archived",
} as const;

export type EamListingStatus = (typeof EamListingStatus)[keyof typeof EamListingStatus];

/** Admin moderation actions. */
export const EamModerationAction = {
  APPROVE: "approve",
  REJECT: "reject",
  FEATURE: "feature",
  UNFEATURE: "unfeature",
  SUSPEND: "suspend",
  FLAG_FRAUD: "flag_fraud",
} as const;

export type EamModerationAction =
  (typeof EamModerationAction)[keyof typeof EamModerationAction];

/** Enterprise license status. */
export const EamLicenseStatus = {
  ACTIVE: "active",
  EXPIRED: "expired",
  REVOKED: "revoked",
  PENDING: "pending",
} as const;

export type EamLicenseStatus = (typeof EamLicenseStatus)[keyof typeof EamLicenseStatus];

/** Creator withdrawal status. */
export const EamWithdrawalStatus = {
  PENDING: "pending",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
  CANCELLED: "cancelled",
} as const;

export type EamWithdrawalStatus =
  (typeof EamWithdrawalStatus)[keyof typeof EamWithdrawalStatus];

/** Supported currencies. */
export const EamCurrencyCode = {
  USD: "USD",
  EUR: "EUR",
  GBP: "GBP",
  SAR: "SAR",
  AED: "AED",
} as const;

export type EamCurrencyCode = (typeof EamCurrencyCode)[keyof typeof EamCurrencyCode];

/** Search sort modes. */
export const EamSearchSortMode = {
  RELEVANCE: "relevance",
  AI_RANK: "ai_rank",
  QUALITY: "quality",
  POPULARITY: "popularity",
  SUCCESS: "success",
  RECENT: "recent",
  PRICE_ASC: "price_asc",
  PRICE_DESC: "price_desc",
  RATING: "rating",
} as const;

export type EamSearchSortMode =
  (typeof EamSearchSortMode)[keyof typeof EamSearchSortMode];

/** Marketplace lifecycle events. */
export const EamEventType = {
  LISTING_CREATED: "listing.created",
  LISTING_PUBLISHED: "listing.published",
  LISTING_UPDATED: "listing.updated",
  LISTING_ARCHIVED: "listing.archived",
  AI_SCORES_GENERATED: "ai_scores.generated",
  PURCHASE_COMPLETED: "purchase.completed",
  LICENSE_ISSUED: "license.issued",
  MODERATION_RESOLVED: "moderation.resolved",
  WITHDRAWAL_REQUESTED: "withdrawal.requested",
  COPYRIGHT_REPORTED: "copyright.reported",
} as const;

export type EamEventType = (typeof EamEventType)[keyof typeof EamEventType];

/** Monetization extras beyond pricing model. */
export const EamMonetizationFeature = {
  COUPON: "coupon",
  AFFILIATE: "affiliate",
  REVENUE_SHARE: "revenue_share",
  MARKETPLACE_COMMISSION: "marketplace_commission",
} as const;

export type EamMonetizationFeature =
  (typeof EamMonetizationFeature)[keyof typeof EamMonetizationFeature];
