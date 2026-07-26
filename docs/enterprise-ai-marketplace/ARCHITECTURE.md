# Enterprise AI Marketplace — Architecture Report

## Overview

The **Enterprise AI Marketplace** is a new platform module built alongside the existing `marketplace-platform` without modifying its architecture. It provides the world's largest certification learning resource marketplace with AI-ranked discovery, versioning, and enterprise licensing.

## Module Identity

| Property | Value |
|----------|-------|
| Module path | `services/enterprise-ai-marketplace/` |
| Types path | `types/enterprise-ai-marketplace/` |
| Repository | `lib/repositories/enterprise-ai-marketplace/` |
| API prefix | `/api/enterprise-marketplace/` |
| PlatformModule enum | `ENTERPRISE_AI_MARKETPLACE` |
| Prisma schema | `prisma/schema/enterprise-ai-marketplace.prisma` |

## Architecture Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    API Routes (Next.js App Router)           │
│              /api/enterprise-marketplace/*                   │
└──────────────────────────┬──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│           Enterprise AI Marketplace Orchestrator             │
│         enterpriseAiMarketplaceService (DI factory)          │
└──────────────────────────┬──────────────────────────────────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
┌───────▼──────┐  ┌────────▼────────┐  ┌─────▼──────┐
│   Services   │  │     Engines     │  │  Adapters  │
│ seller       │  │ ai-ranking      │  │ marketplace│
│ listing      │  │ search          │  │ -platform  │
│ ai-ranking   │  │ monetization    │  │ (read-only)│
│ search       │  └─────────────────┘  └────────────┘
│ buyer        │
│ creator      │
│ enterprise   │
│ admin        │
└───────┬──────┘
        │
┌───────▼──────────────────────────────────────────────────────┐
│                    Repository Layer (IEamStore)                 │
│  Prisma relational (Eam*) + PlatformEntity JSON (search/rev) │
└───────────────────────────────────────────────────────────────┘
```

## Supported Product Types (17)

Courses, PDF Books, Study Guides, Notes, Flashcards, Question Banks, Mock Exams, AI Tutors, AI Mentors, AI Coaches, Study Plans, Prompt Packs, Certification Bundles, Templates, Video Courses, Audio Lessons, Community Collections.

## Seller Types (7)

Student, Instructor, Training Center, University, Enterprise, Publisher, Official ExamPilot.

## Monetization Models

Free, Paid, Subscription, One-time purchase, Rental, Bundle, Enterprise License, plus Coupon, Affiliate, Revenue Share, and Marketplace Commission support.

## AI Features

Automatically generated on listing create/update via `aiRanking.generateScores()`:

- Quality Score, Difficulty Score, Readability, Coverage
- Popularity Prediction, Success Prediction
- Recommended Audience, Auto-generated Tags/Keywords
- AI Summary, AI Description, AI Preview

## Integration with Existing Platform

The module integrates with `marketplace-platform` via `createEamMarketplacePlatformAdapter()` — a read-only bridge that does not modify existing marketplace code.

## Key Design Decisions

1. **No breaking changes** — existing `marketplace-platform` untouched
2. **Repository pattern** — `IEamStore` interface with Prisma implementation
3. **Service interfaces** — all services implement typed contracts in `types/`
4. **Dual persistence** — relational Prisma for indexed data, PlatformEntity JSON for search index and revenue records
5. **Event bus** — decoupled lifecycle events via `IEamEventBus`

## File Structure

```
types/enterprise-ai-marketplace/
  common.ts, enums.ts, models.ts, queries.ts
  store.ts, services.ts, result.ts, events.ts
  integration.ts, index.ts

services/enterprise-ai-marketplace/
  enterprise-ai-marketplace.service.ts  (orchestrator)
  services/  (seller, listing, ai-ranking, search, buyer, creator, enterprise, admin)
  engines/   (ai-ranking, search, monetization)
  adapters/  (marketplace-platform)
  events/    (eam-event-bus)
  utils/     (eam.utils)

lib/repositories/enterprise-ai-marketplace/
  prisma-enterprise-ai-marketplace.repository.ts
  eam-mappers.ts

app/api/enterprise-marketplace/
  listings/, search/, wishlist/, compare/, library/
  recommendations/, creator/, admin/, enterprise/
```
