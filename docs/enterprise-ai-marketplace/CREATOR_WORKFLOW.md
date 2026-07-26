# Enterprise AI Marketplace — Creator Workflow

## 1. Register as Seller

Create a seller profile via `enterpriseAiMarketplaceService.seller.create()`:

- Choose seller kind: Student, Instructor, Training Center, University, Enterprise, Publisher, or Official ExamPilot
- Provide display name, slug, bio, avatar

## 2. Create a Listing

```
POST /api/enterprise-marketplace/listings
```

1. Select **product kind** (course, mock exam, flashcards, etc.)
2. Set **pricing model** (free, one-time, subscription, rental, bundle, enterprise license)
3. Provide title, description, price
4. Link certification IDs, categories, tags
5. Listing created in **DRAFT** status
6. **AI scores auto-generated** on creation

## 3. Version Content

Use `listingVersion.create()` to add content versions:

- Version number, changelog
- Content reference (links to content engine)
- Set current version when ready

## 4. Submit for Review

Update listing status to `pending_review` or use publish flow:

```
POST /api/enterprise-marketplace/listings/:id
{ "action": "publish" }
```

Listing enters moderation queue for admin approval.

## 5. After Approval

- Listing status → `published`
- Appears in search index with AI ranking
- AI scores visible to buyers (quality, difficulty, success prediction)

## 6. Monitor Dashboard

```
GET /api/enterprise-marketplace/creator/:sellerId/dashboard
```

Track:
- **Revenue** and **Sales**
- **Downloads** and **Followers**
- **Ratings** and **Reviews**
- **Products** (total / published / pending moderation)
- **Analytics** and **Conversion Rate**
- **Refunds** and **Pending Withdrawals**
- **Top Listings**

## 7. Request Withdrawal

```
POST /api/enterprise-marketplace/creator/:sellerId/dashboard
{ "amountCents": 50000 }
```

Withdrawal enters processing queue.

## Monetization Options

| Model | Use Case |
|-------|----------|
| Free | Lead generation, community content |
| One-time | Courses, mock exams, study guides |
| Subscription | Ongoing access, AI tutors |
| Rental | Temporary access (rentalDays field) |
| Bundle | Certification bundles |
| Enterprise License | Organization seat-based licensing |
| Coupon | Discount codes via EamCoupon |
| Affiliate | Referral tracking via EamAffiliateRecord |
| Revenue Share | Platform commission (default 15%) |

## AI Enrichment

Re-generate AI scores anytime:

```
POST /api/enterprise-marketplace/listings/:id
{ "action": "generate-ai-scores" }
```

Generates: quality, difficulty, readability, coverage, popularity, success scores, tags, keywords, summary, description, preview, recommended audience.
