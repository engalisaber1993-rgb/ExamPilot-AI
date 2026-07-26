# Enterprise AI Marketplace — API Documentation

Base URL: `/api/enterprise-marketplace`

All routes use `dynamic = "force-dynamic"`. Authenticated routes require session cookie.

## Listings

### `GET /listings`

List marketplace listings.

| Query | Type | Description |
|-------|------|-------------|
| page | number | Page number (default 1) |
| pageSize | number | Items per page (default 20) |
| productKind | string | Filter by product kind |
| status | string | Filter by status (default: published) |

### `POST /listings` 🔒

Create a new listing. Auto-generates AI scores on success.

**Body:**
```json
{
  "sellerId": "uuid",
  "productKind": "course",
  "pricingModel": "one_time",
  "slug": "aws-solutions-architect-course",
  "title": "AWS Solutions Architect Complete Course",
  "description": "...",
  "priceCents": 4999,
  "currency": "USD",
  "certificationIds": ["uuid"],
  "categoryIds": [],
  "tagIds": []
}
```

### `GET /listings/:id`

Get listing by ID.

### `PATCH /listings/:id` 🔒

Update listing fields.

### `POST /listings/:id` 🔒

Listing actions. Body: `{ "action": "publish" | "archive" | "generate-ai-scores" }`

---

## Search

### `GET /search`

Advanced AI-ranked search.

| Query | Type | Description |
|-------|------|-------------|
| q | string | Search query |
| sort | string | ai_rank, quality, popularity, success, recent, rating, price_asc, price_desc |
| minQuality | number | Minimum quality score |
| minPrice | number | Minimum price (dollars) |
| maxPrice | number | Maximum price (dollars) |
| productKind | string | Filter by product kind |
| page, pageSize | number | Pagination |

**Response:**
```json
{
  "listings": [...],
  "sortMode": "ai_rank",
  "total": 42,
  "facets": {
    "productKind": { "course": 15, "mock_exam": 8 },
    "pricingModel": { "one_time": 20, "free": 5 }
  }
}
```

---

## Buyer Experience

### `GET /wishlist` 🔒 — List wishlist
### `POST /wishlist` 🔒 — Add `{ "listingId": "uuid" }`
### `DELETE /wishlist?listingId=uuid` 🔒 — Remove from wishlist

### `GET /compare` 🔒 — Get compare list (max 4 items)
### `POST /compare` 🔒 — Add `{ "listingId": "uuid" }`
### `DELETE /compare?listingId=uuid` 🔒 — Remove from compare

### `GET /library` 🔒 — My library (purchased content)
| Query | Description |
|-------|-------------|
| inProgress | `true` for continue-learning items |

### `GET /recommendations` 🔒 — AI recommendations for user

---

## Creator Dashboard

### `GET /creator/:sellerId/dashboard` 🔒

Returns revenue, sales, downloads, followers, ratings, products, analytics, conversion rate, refunds, pending withdrawals, top listings.

### `POST /creator/:sellerId/dashboard` 🔒

Request withdrawal. Body: `{ "amountCents": 50000 }`

---

## Enterprise

### `POST /enterprise/licenses` 🔒 (ORG_ADMIN+)

**Purchase license:** `{ "action": "purchase", "organizationId": "uuid", "listingId": "uuid", "seatLimit": 50 }`

**Assign content:** `{ "action": "assign", "licenseId": "uuid", "userId": "uuid" }`

### `GET /enterprise/licenses?organizationId=uuid` 🔒

Organization analytics: licenses, assignments, completion rate.

---

## Admin

### `GET /admin/moderation` 🔒 (ADMIN)

List pending moderation queue.

### `POST /admin/moderation` 🔒 (ADMIN)

Actions: `{ "action": "approve"|"reject"|"feature", "listingId": "uuid", "reason": "..." }`

### `GET /admin/revenue` 🔒 (ADMIN)

Revenue dashboard: total revenue, sales, listings, pending moderation, copyright reports, top sellers.

---

## Error Responses

```json
{ "error": "Message", "code": "NOT_FOUND" }
```

Codes: `NOT_FOUND`, `VALIDATION_FAILED`, `UNAUTHORIZED`, `FORBIDDEN`, `COMPARE_LIMIT_EXCEEDED`, `INTERNAL_ERROR`
