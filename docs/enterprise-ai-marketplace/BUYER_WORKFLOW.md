# Enterprise AI Marketplace — Buyer Workflow

## 1. Discover Content

### Advanced Search
```
GET /api/enterprise-marketplace/search?q=aws+architect&sort=ai_rank&minQuality=70
```

Filter by:
- Product kind (17 types)
- Pricing model
- Quality score, price range
- Certification, category, tags

Sort by: AI rank (default), quality, popularity, success prediction, rating, price, recency.

### Recommendations
```
GET /api/enterprise-marketplace/recommendations
```

AI-ranked personalized recommendations based on success prediction and quality scores.

## 2. Evaluate Products

### View Listing Details
```
GET /api/enterprise-marketplace/listings/:id
```

Review AI-generated metadata:
- Quality Score, Difficulty Score
- Readability, Coverage
- Popularity & Success Predictions
- Recommended Audience
- AI Summary, Description, Preview
- Auto-generated Tags & Keywords

### Compare Products
```
POST /api/enterprise-marketplace/compare  { "listingId": "uuid" }
GET  /api/enterprise-marketplace/compare
```

Compare up to 4 listings side-by-side.

## 3. Save for Later

### Wishlist
```
POST /api/enterprise-marketplace/wishlist  { "listingId": "uuid" }
GET  /api/enterprise-marketplace/wishlist
```

## 4. Purchase / Acquire

Purchase flow integrates with billing platform. On completion, content added to library:

```
GET /api/enterprise-marketplace/library
```

## 5. Learn

### My Library
All purchased and licensed content with progress tracking.

### Continue Learning
```
GET /api/enterprise-marketplace/library?inProgress=true
```

Returns in-progress items sorted by last access.

### Recently Viewed
Automatically tracked when viewing listing details.

## 6. Track Progress

Progress updated via library service:
- `progressPct` on library entries
- Completion certificates (future integration)

## Buyer Feature Matrix

| Feature | API Endpoint |
|---------|-------------|
| Advanced Search | GET /search |
| Filters & Facets | GET /search?productKind=&minQuality= |
| Wishlist | /wishlist |
| Compare | /compare |
| Recommendations | /recommendations |
| Continue Learning | /library?inProgress=true |
| Recently Viewed | (auto-tracked) |
| My Purchases | /library |
| My Library | /library |
| Certificates | (via learning workflow integration) |
