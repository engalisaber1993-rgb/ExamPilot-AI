# Enterprise AI Marketplace — Database Schema

## Prisma Models

Schema file: `prisma/schema/enterprise-ai-marketplace.prisma`

### Enums

| Enum | Values |
|------|--------|
| `EamProductKind` | COURSE, PDF_BOOK, STUDY_GUIDE, NOTES, FLASHCARDS, QUESTION_BANK, MOCK_EXAM, AI_TUTOR, AI_MENTOR, AI_COACH, STUDY_PLAN, PROMPT_PACK, CERTIFICATION_BUNDLE, TEMPLATE, VIDEO_COURSE, AUDIO_LESSON, COMMUNITY_COLLECTION |
| `EamSellerKind` | STUDENT, INSTRUCTOR, TRAINING_CENTER, UNIVERSITY, ENTERPRISE, PUBLISHER, OFFICIAL_EXAMPILOT |
| `EamPricingModel` | FREE, PAID, SUBSCRIPTION, ONE_TIME, RENTAL, BUNDLE, ENTERPRISE_LICENSE |
| `EamListingStatus` | DRAFT, PENDING_REVIEW, APPROVED, PUBLISHED, REJECTED, SUSPENDED, ARCHIVED |
| `EamModerationAction` | APPROVE, REJECT, FEATURE, UNFEATURE, SUSPEND, FLAG_FRAUD |
| `EamLicenseStatus` | ACTIVE, EXPIRED, REVOKED, PENDING |
| `EamWithdrawalStatus` | PENDING, PROCESSING, COMPLETED, FAILED, CANCELLED |

### Relational Tables

| Table | Purpose |
|-------|---------|
| `eam_sellers` | Seller profiles (student, instructor, publisher, etc.) |
| `eam_listings` | Versioned, AI-scored marketplace products |
| `eam_listing_versions` | Content version history |
| `eam_ai_score_snapshots` | AI score generation history |
| `eam_wishlist_entries` | Buyer wishlists |
| `eam_compare_entries` | Product comparison lists |
| `eam_recently_viewed` | Recently viewed tracking |
| `eam_library_entries` | Purchased/licensed content library |
| `eam_enterprise_licenses` | Organization license grants |
| `eam_content_assignments` | Enterprise content assignments |
| `eam_moderation_records` | Admin moderation audit trail |
| `eam_copyright_reports` | Copyright infringement reports |
| `eam_affiliate_records` | Affiliate tracking |
| `eam_withdrawals` | Creator withdrawal requests |
| `eam_coupons` | Marketplace coupons |

### PlatformEntity JSON Store

| Entity Type | Module | Purpose |
|-------------|--------|---------|
| `search_document` | ENTERPRISE_AI_MARKETPLACE | Search index documents |
| `revenue_share` | ENTERPRISE_AI_MARKETPLACE | Revenue share records |

### Key Indexes

- `eam_listings`: productKind+status, qualityScore DESC, popularityScore DESC, publishedAt DESC
- `eam_sellers`: userId, organizationId, sellerKind+isActive
- `eam_enterprise_licenses`: organizationId, listingId, status
- `eam_wishlist_entries`: userId+addedAt DESC

### AI Score Columns on `eam_listings`

```
qualityScore, difficultyScore, readabilityScore, coverageScore,
popularityScore, successScore, aiSummary, aiDescription, aiPreview,
aiTags[], aiKeywords[], recommendedAudience[]
```

## Entity Relationship Diagram

```mermaid
erDiagram
    EamSeller ||--o{ EamListing : sells
    EamListing ||--o{ EamListingVersion : versions
    EamListing ||--o{ EamAiScoreSnapshot : ai_scores
    EamEnterpriseLicense ||--o{ EamContentAssignment : assigns
    EamSeller ||--o{ EamWithdrawal : withdraws
```

## Migration

```bash
npm run db:push    # Apply schema to database
npm run db:generate # Regenerate Prisma client
```
