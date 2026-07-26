# Enterprise AI Marketplace — Admin Workflow

## 1. Moderation Queue

### View Pending Items
```
GET /api/enterprise-marketplace/admin/moderation
```

Lists all listings with status `pending_review`.

### Approve Listing
```
POST /api/enterprise-marketplace/admin/moderation
{
  "action": "approve",
  "listingId": "uuid"
}
```

- Sets status → `approved`
- Records moderation audit trail
- Publishes `MODERATION_RESOLVED` event

### Reject Listing
```
POST /api/enterprise-marketplace/admin/moderation
{
  "action": "reject",
  "listingId": "uuid",
  "reason": "Content does not meet quality standards"
}
```

### Feature Listing
```
POST /api/enterprise-marketplace/admin/moderation
{
  "action": "feature",
  "listingId": "uuid"
}
```

Sets `isFeatured = true` for homepage/catalog prominence.

## 2. Fraud Detection

Moderation actions include `FLAG_FRAUD` and `SUSPEND`:

- Record via `admin.recordModeration()`
- Suspended listings removed from search index
- Seller account can be deactivated separately

## 3. Copyright Reports

```
enterpriseAiMarketplaceService.admin.reportCopyright({
  listingId, reporterId, description, evidence: []
})
```

Report lifecycle: `pending` → `reviewing` → `resolved` | `dismissed`

Admin can list reports:
```
enterpriseAiMarketplaceService.admin.listCopyrightReports({ status: "pending" })
```

## 4. Revenue Dashboard

```
GET /api/enterprise-marketplace/admin/revenue
```

Returns:
- **Total Revenue** and **Total Sales**
- **Total Listings** / **Published Listings**
- **Pending Moderation** count
- **Fraud Flags** and **Copyright Reports**
- **Top Sellers** by revenue
- **Revenue by Product Kind** breakdown
- **Revenue by Pricing Model** breakdown

## 5. Featured Products

Use `feature` moderation action or directly update listing:

```
listing.update(id, { isFeatured: true })
```

Featured listings appear first in AI-ranked search results.

## Admin Capability Matrix

| Capability | Service Method | API |
|------------|---------------|-----|
| Approve products | admin.approveListing | POST /admin/moderation |
| Reject products | admin.rejectListing | POST /admin/moderation |
| Featured products | admin.featureListing | POST /admin/moderation |
| Moderation queue | admin.listPendingModeration | GET /admin/moderation |
| Fraud detection | admin.recordModeration(FLAG_FRAUD) | Service layer |
| Copyright reports | admin.reportCopyright | Service layer |
| Revenue dashboard | admin.getRevenueDashboard | GET /admin/revenue |

## Required Roles

| Endpoint | Required Role |
|----------|--------------|
| /admin/moderation | ADMIN, SUPER_ADMIN |
| /admin/revenue | ADMIN, SUPER_ADMIN |
| /enterprise/licenses | ORG_ADMIN, ADMIN, SUPER_ADMIN |

## Audit Trail

All moderation actions recorded in `eam_moderation_records`:
- listingId, action, moderatorId, reason, notes, timestamp
