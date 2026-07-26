# ExamPilot AI — System Architecture

**Last updated:** July 2026  
**Stack:** Next.js 16 · React 19 · TypeScript 5 · Tailwind CSS 4

---

## Architecture Overview

ExamPilot AI follows a **layered, feature-sliced architecture** optimized for Next.js App Router. Business logic lives in services; UI is organized by feature domain; pages remain thin compositors.

```
┌─────────────────────────────────────────────────────────────┐
│                        Presentation                         │
│  app/ (routes)  ·  features/ (UI slices)  ·  components/ui  │
├─────────────────────────────────────────────────────────────┤
│                      Application Layer                      │
│           services/  ·  hooks/  ·  lib/utils                 │
├─────────────────────────────────────────────────────────────┤
│                        Domain Layer                         │
│              types/  ·  constants/  ·  config/              │
├─────────────────────────────────────────────────────────────┤
│                         Data Layer                          │
│         data/mock/ (today)  →  API / Database (planned)     │
└─────────────────────────────────────────────────────────────┘
```

---

## Directory Structure

```
ExamPilot-AI/
├── app/                        # Next.js App Router
│   ├── layout.tsx              # Root layout, fonts, ThemeProvider
│   ├── globals.css             # Tailwind v4 + design tokens
│   ├── api/                    # API routes
│   │   └── health/route.ts     # Health check (only route today)
│   ├── (main)/                 # Learner app route group
│   │   ├── layout.tsx          # Wraps AppShell
│   │   ├── page.tsx            # Dashboard V2 home
│   │   ├── study/
│   │   ├── practice/
│   │   ├── mock-exams/
│   │   ├── ai-tutor/
│   │   ├── ai-mentor/
│   │   ├── mistake-bank/
│   │   ├── flashcards/
│   │   ├── knowledge-map/
│   │   ├── analytics/
│   │   ├── achievements/
│   │   ├── study-planner/
│   │   └── settings/
│   └── (admin)/                # Admin route group (scaffold)
│       └── admin/page.tsx
│
├── features/                   # Feature slices (preferred UI home)
│   ├── dashboard/              # V1 + V2 dashboard widgets
│   │   ├── components/         # V1 sections
│   │   ├── v2/                 # Dashboard V2
│   │   └── lib/                # motion, dashboard-metrics
│   ├── shell/                  # AppShell, sidebar, header, theme
│   └── shared/                 # GlassCard, PageHeader
│
├── components/                 # Shared UI primitives
│   └── ui/                     # shadcn-style Radix components
│
├── services/                   # Data access & business logic
│   ├── certifications/cfm/     # CFM-specific service
│   ├── user/                   # User profile service
│   └── ai/                     # AI service scaffold
│
├── data/mock/cfm/              # Static CFM seed data
├── types/                      # Platform-agnostic domain types
├── config/                     # site, certifications, env
├── constants/                  # routes, navigation
├── hooks/                      # useSidebarState
└── lib/                        # utils (cn), deprecated shims
```

---

## Request & Rendering Flow

### Server Component Pages (Default)

Most pages are React Server Components that call services synchronously at render time:

```
HTTP Request
    → app/(main)/[route]/page.tsx   (Server Component)
        → cfmService.getXxx()        (Service layer)
            → data/mock/cfm          (Mock data today)
        → JSX with features/* + components/ui/*
    → HTML streamed to client
```

**Server pages:** `/`, `/study`, `/practice`, `/mock-exams`, `/ai-mentor`, `/mistake-bank`, `/knowledge-map`, `/analytics`, `/achievements`, `/study-planner`, `/admin`

### Client Component Boundaries

Interactive UI is isolated in `"use client"` modules:

| Module | Reason |
|--------|--------|
| `features/shell/*` | Sidebar toggle, mobile drawer, theme |
| `features/dashboard/*` | Framer Motion animations |
| `app/(main)/ai-tutor/page.tsx` | Chat input state |
| `app/(main)/flashcards/page.tsx` | Card flip/navigation |
| `app/(main)/settings/page.tsx` | Form controls |

**No `"use server"` actions exist yet.** All mutations are unimplemented.

---

## Service Layer Pattern

Services abstract data access so UI never imports mock files directly.

```typescript
// Preferred pattern
import { cfmService } from "@/services/certifications/cfm";

export default function StudyPage() {
  const modules = cfmService.getStudyModules();
  // render...
}
```

### Service Registry

| Service | File | Responsibility |
|---------|------|----------------|
| `cfmService` | `services/certifications/cfm/cfm.service.ts` | All CFM learning data (12 getters) |
| `userService` | `services/user/user.service.ts` | Current user profile |
| `aiService` | `services/ai/ai.service.ts` | AI tutor requests (placeholder) |

### Migration Path

```
Today:     UI → Service → Mock Data (TypeScript imports)
Phase 1:   UI → Service → fetch("/api/...") → Database
Phase 2+:  Mobile → Same Service interface → Shared API
```

Each service method maps 1:1 to a future API endpoint. See [API.md](./API.md).

---

## Multi-Certification Architecture

Certifications are registered in `config/certifications.ts`:

```typescript
certifications = {
  cfm: { id, slug, name, shortName, description },
  // Future: cma, cpa, etc.
}
```

Each certification gets:
- `services/certifications/[cert]/[cert].service.ts`
- `data/mock/[cert]/` or database tables scoped by `certification_id`
- Shared types in `types/` parameterized by domain content

The UI resolves the active certification from user profile or route context.

---

## Routing Architecture

Routes are centralized in `constants/routes.ts` to support refactors and future mobile deep links:

```typescript
export const ROUTES = {
  home: "/",
  study: "/study",
  practice: "/practice",
  // ...
} as const;
```

Navigation items in `constants/navigation.ts` reference `ROUTES.*` and are consumed by the sidebar.

### Route Groups

| Group | Layout | Purpose |
|-------|--------|---------|
| `(main)` | `AppShell` (sidebar + header) | Learner experience |
| `(admin)` | Minimal (no shell yet) | Admin panel scaffold |

---

## State Management

| State Type | Approach |
|------------|----------|
| Server data | Fetched in Server Components via services |
| UI chrome | React `useState` in shell hooks (`useSidebarState`) |
| Theme | `next-themes` via `ThemeProvider` |
| Forms | Local component state (no global store) |
| Global app state | **Not implemented** — no Zustand/Redux/Context for data |

Future: React Query or SWR for client-side cache when API is live.

---

## Styling Architecture

- **Tailwind CSS v4** with `@theme inline` token mapping in `app/globals.css`
- **CSS custom properties** for light/dark themes
- **CVA (class-variance-authority)** for component variants (Button, Badge)
- **`cn()` utility** (`lib/utils.ts`) — clsx + tailwind-merge
- **Framer Motion** for dashboard animations (`features/dashboard/lib/motion.ts`)

See [UI_GUIDELINES.md](./UI_GUIDELINES.md) for full design system documentation.

---

## Import Conventions

### Preferred

```typescript
import { DashboardV2 } from "@/features/dashboard/v2";
import { cfmService } from "@/services/certifications/cfm";
import { ROUTES } from "@/constants/routes";
import { Button } from "@/components/ui/button";
import type { Topic } from "@/types";
```

### Deprecated (do not use in new code)

```typescript
// ❌ Legacy re-exports
import { WelcomeCard } from "@/components/dashboard/welcome-card";
import { cfmData } from "@/lib/data/cfm-data";
```

---

## Deployment Topology (Planned)

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   Vercel     │────►│  Next.js App │────►│  PostgreSQL  │
│   (CDN/Edge) │     │  API Routes  │     │  (Database)  │
└──────────────┘     └──────┬───────┘     └──────────────┘
                            │
                     ┌──────▼───────┐
                     │  LLM Provider│
                     │  (OpenAI/etc)│
                     └──────────────┘
```

Currently: static export / SSR from mock data only. Health check at `GET /api/health`.

---

## Security Considerations (Planned)

| Concern | Current | Planned |
|---------|---------|---------|
| Authentication | None | NextAuth / Clerk |
| Authorization | None | RBAC (learner, admin) |
| API validation | N/A | Zod request schemas |
| AI prompt injection | N/A | System prompt guardrails |
| Rate limiting | N/A | Per-user API limits |
| Secrets | `AI_API_KEY` env var defined | Vault / Vercel env |

---

## Related Documents

- [FEATURES.md](./FEATURES.md)  
- [DATABASE.md](./DATABASE.md)  
- [API.md](./API.md)  
- [UI_GUIDELINES.md](./UI_GUIDELINES.md)  
- [AI_ENGINE.md](./AI_ENGINE.md)  
