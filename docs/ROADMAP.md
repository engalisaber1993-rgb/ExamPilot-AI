# ExamPilot AI — Product Roadmap

**Last updated:** July 2026  
**Current version:** 0.1.0

---

## Roadmap Overview

```
Phase 0 ──► Phase 1 ──► Phase 2 ──► Phase 3 ──► Phase 4
  UI Shell    Backend     AI Engine    Multi-Cert    Scale
  (NOW)       Foundation  Integration  Expansion     & B2B
```

---

## Phase 0 — UI Shell & Design System ✅ *In Progress*

**Goal:** Fully navigable learner experience with mock data and production-quality UI.

| Deliverable | Status |
|-------------|--------|
| Next.js 16 App Router scaffold | ✅ Done |
| Dark theme + glassmorphism design system | ✅ Done |
| App shell (sidebar, header, theme toggle) | ✅ Done |
| 13 learner routes with page layouts | ✅ Done |
| CFM mock data + `cfmService` | ✅ Done |
| Dashboard V1 components | ✅ Done |
| Dashboard V2 (premium SaaS dashboard) | ✅ Done |
| Framer Motion animations | ✅ Done |
| Domain types + service layer abstraction | ✅ Done |
| Health check API | ✅ Done |
| Documentation system (`/docs`) | ✅ Done |

**Exit criteria:** All routes render; build passes; design system documented.

---

## Phase 1 — Backend Foundation

**Goal:** Persistent data, authentication, and real user sessions.

| Deliverable | Priority | Notes |
|-------------|----------|-------|
| Database schema design | P0 | See [DATABASE.md](./DATABASE.md) |
| ORM setup (Prisma or Drizzle) | P0 | PostgreSQL recommended |
| User authentication (NextAuth / Clerk) | P0 | Replace mock `userProfile` |
| User preferences persistence | P1 | Settings page currently non-functional |
| Study session recording | P0 | Log practice, study, mock attempts |
| Progress aggregation jobs | P1 | Compute readiness, mastery, streaks |
| REST / tRPC API layer | P0 | See [API.md](./API.md) |
| Environment validation (Zod) | P1 | Expand `config/env.ts` |
| Remove deprecated import paths | P2 | `components/dashboard`, `lib/data` |

**Exit criteria:** Real user can sign up, complete a practice session, and see updated dashboard stats.

---

## Phase 2 — AI Engine Integration

**Goal:** Live AI tutor, mentor, and adaptive coaching.

| Deliverable | Priority | Notes |
|-------------|----------|-------|
| `POST /api/ai/tutor` endpoint | P0 | Wire `aiService.askTutor()` |
| LLM provider integration | P0 | OpenAI / Anthropic via `AI_API_KEY` |
| AI Tutor streaming chat | P0 | Replace hardcoded conversation |
| AI Mentor personalized insights | P1 | Replace static `mentorInsights` |
| AI Coach upgrade (LLM-backed) | P1 | Enhance rule-based `AICoachV2` |
| RAG over CFM content | P1 | Domain-aware context retrieval |
| Prompt templates + safety guardrails | P0 | System prompts per certification |
| AI usage metering / rate limits | P1 | Per-user token budgets |

**Exit criteria:** AI Tutor returns real, topic-aware responses; AI Mentor generates personalized weekly plans.

See [AI_ENGINE.md](./AI_ENGINE.md) for detailed AI architecture.

---

## Phase 3 — Learning Engine & Multi-Certification

**Goal:** Full practice/mock exam flows and second certification track.

| Deliverable | Priority | Notes |
|-------------|----------|-------|
| Question bank + CRUD admin | P0 | Admin panel scaffold exists |
| Practice session engine | P0 | Start, answer, score, explain |
| Mock exam simulation | P0 | Timed, scored, domain breakdown |
| Spaced repetition (SM-2 or FSRS) | P1 | Flashcards currently UI-only |
| Mistake bank auto-population | P1 | From practice/mock sessions |
| Study module content delivery | P1 | Replace `#` placeholder links |
| CMA certification track | P2 | Second entry in cert registry |
| Search (header + global) | P2 | Currently UI-only placeholder |
| Notification system | P2 | Bell icon + settings toggles |

**Exit criteria:** User completes full mock exam; flashcards adapt to performance; admin can add questions.

---

## Phase 4 — Scale, Analytics & B2B

**Goal:** Production hardening, institutional features, mobile readiness.

| Deliverable | Priority | Notes |
|-------------|----------|-------|
| CI/CD pipeline | P0 | GitHub Actions + preview deploys |
| Test suite (unit + E2E) | P0 | No tests exist today |
| Performance monitoring | P1 | Core Web Vitals, API latency |
| Admin panel (full) | P1 | User/content/analytics management |
| Institutional licensing | P2 | Cohort management, SSO |
| Mobile app (React Native) | P2 | Types already platform-agnostic |
| Offline study mode | P3 | PWA or native sync |
| Exam pass rate tracking | P2 | Post-exam survey integration |

**Exit criteria:** Production deployment with monitoring; admin can manage content; 99.9% uptime SLA.

---

## Technical Debt Register

| Item | Location | Priority |
|------|----------|----------|
| Deprecated `components/dashboard/` re-exports | `components/dashboard/*` | P2 |
| Deprecated `components/layout/` re-exports | `components/layout/*` | P2 |
| Deprecated `lib/data/cfm-data.ts` | `lib/data/cfm-data.ts` | P2 |
| Settings "stored locally" copy is inaccurate | `app/(main)/settings/page.tsx` | P1 |
| No Server Actions for mutations | App-wide | P1 |
| AI Tutor hardcoded chat history | `app/(main)/ai-tutor/page.tsx` | P0 |
| Study module links to `#` | `app/(main)/study/page.tsx` | P1 |

---

## Milestone Timeline (Suggested)

| Quarter | Focus |
|---------|-------|
| **Q3 2026** | Phase 1 — Database, auth, API foundation |
| **Q4 2026** | Phase 2 — AI engine live; practice sessions |
| **Q1 2027** | Phase 3 — Mock exams, SRS, admin panel |
| **Q2 2027** | Phase 4 — Production launch, second cert, B2B pilot |

---

## Related Documents

- [PROJECT_VISION.md](./PROJECT_VISION.md)  
- [ARCHITECTURE.md](./ARCHITECTURE.md)  
- [TASKS.md](./TASKS.md) — Actionable backlog  
- [CHANGELOG.md](./CHANGELOG.md) — Release history  
