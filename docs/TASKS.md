# ExamPilot AI — Task Backlog

**Last updated:** July 2026  
**Sprint focus:** Phase 1 — Backend Foundation

---

## Priority Legend

| Priority | Meaning |
|----------|---------|
| **P0** | Blocker — required for next milestone |
| **P1** | High — should complete in current phase |
| **P2** | Medium — important but deferrable |
| **P3** | Low — nice to have |

| Status | Meaning |
|--------|---------|
| ⬜ | Not started |
| 🔶 | In progress |
| ✅ | Done |
| ❌ | Cancelled |

---

## P0 — Critical Path (Phase 1)

### Database & Auth

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| DB-001 | Design Prisma schema from `types/` | ⬜ | — | See [DATABASE.md](./DATABASE.md) |
| DB-002 | Set up PostgreSQL (Neon/Supabase) | ⬜ | — | Connection pooling required |
| DB-003 | Write seed script from `data/mock/cfm/` | ⬜ | — | Preserve Alex Morgan persona |
| DB-004 | Migrate `cfmService` to database queries | ⬜ | — | Keep mock fallback for dev |
| AUTH-001 | Integrate authentication (NextAuth/Clerk) | ⬜ | — | Replace mock user |
| AUTH-002 | Protect API routes with session middleware | ⬜ | — | |
| AUTH-003 | Wire `userService` to auth + DB | ⬜ | — | |

### API Foundation

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| API-001 | Implement `GET /api/user/profile` | ⬜ | — | |
| API-002 | Implement `GET /api/user/stats` | ⬜ | — | Dashboard stats |
| API-003 | Implement `GET /api/certifications/:id/topics` | ⬜ | — | |
| API-004 | Add Zod validation to `config/env.ts` | ⬜ | — | |
| API-005 | Standardize error response format | ⬜ | — | See [API.md](./API.md) |

---

## P0 — Critical Path (Phase 2)

### AI Engine

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| AI-001 | Implement `POST /api/ai/tutor` | ⬜ | — | See [AI_ENGINE.md](./AI_ENGINE.md) |
| AI-002 | Wire `aiService.askTutor()` to API | ⬜ | — | |
| AI-003 | Add streaming SSE response to tutor | ⬜ | — | |
| AI-004 | Replace hardcoded AI Tutor conversation | ⬜ | — | `app/(main)/ai-tutor/page.tsx` |
| AI-005 | Write CFM system prompt templates | ⬜ | — | |
| AI-006 | Add rate limiting on AI endpoints | ⬜ | — | 20 msg/hour/user |

---

## P1 — High Priority

### Learning Engine

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| LEARN-001 | Build practice session flow (start → answer → score) | ⬜ | — | |
| LEARN-002 | Build mock exam simulation (timed) | ⬜ | — | |
| LEARN-003 | Auto-populate mistake bank from sessions | ⬜ | — | |
| LEARN-004 | Implement SM-2 spaced repetition for flashcards | ⬜ | — | |
| LEARN-005 | Fix study module links (currently `#`) | ⬜ | — | |
| LEARN-006 | Study planner CRUD (create/edit/delete items) | ⬜ | — | |

### Dashboard & Analytics

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| DASH-001 | Compute readiness score from real session data | ⬜ | — | Background job |
| DASH-002 | Persist and update study streaks | ⬜ | — | |
| DASH-003 | Upgrade AI Coach to hybrid rule + LLM | ⬜ | — | |
| DASH-004 | Add `prefers-reduced-motion` support | ⬜ | — | Accessibility |

### Settings & UX

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| UX-001 | Make settings page persistent | ⬜ | — | |
| UX-002 | Fix inaccurate "stored locally" copy | ⬜ | — | Settings page |
| UX-003 | Implement global search | ⬜ | — | Header placeholder |
| UX-004 | Add notification system | ⬜ | — | Bell icon |

---

## P2 — Medium Priority

### Admin & Content

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| ADMIN-001 | Build admin shell layout | ⬜ | — | Replace placeholder |
| ADMIN-002 | Question bank CRUD | ⬜ | — | |
| ADMIN-003 | Study module content editor | ⬜ | — | |
| ADMIN-004 | User management dashboard | ⬜ | — | |

### Multi-Certification

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| CERT-001 | Add CMA certification config | ⬜ | — | Second cert track |
| CERT-002 | CMA mock data + service | ⬜ | — | |
| CERT-003 | Certification switcher in settings | ⬜ | — | |

### Code Quality

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| CODE-001 | Remove deprecated `components/dashboard/` re-exports | ⬜ | — | |
| CODE-002 | Remove deprecated `components/layout/` re-exports | ⬜ | — | |
| CODE-003 | Remove deprecated `lib/data/cfm-data.ts` | ⬜ | — | |
| CODE-004 | Add ESLint import boundary rules | ⬜ | — | Enforce `@/features/*` |
| CODE-005 | Set up Vitest unit tests | ⬜ | — | |
| CODE-006 | Set up Playwright E2E tests | ⬜ | — | |

### RAG & AI Enhancement

| ID | Task | Status | Owner | Notes |
|----|------|--------|-------|-------|
| AI-007 | Set up pgvector for content retrieval | ⬜ | — | |
| AI-008 | Index study module content | ⬜ | — | |
| AI-009 | Implement AI Mentor plan generation | ⬜ | — | |
| AI-010 | AI conversation persistence | ⬜ | — | |

---

## P3 — Low Priority / Future

| ID | Task | Status | Notes |
|----|------|--------|-------|
| FUT-001 | CI/CD pipeline (GitHub Actions) | ⬜ | |
| FUT-002 | Performance monitoring (Vercel Analytics) | ⬜ | |
| FUT-003 | PWA offline study mode | ⬜ | |
| FUT-004 | React Native mobile app | ⬜ | Types ready |
| FUT-005 | Institutional B2B licensing | ⬜ | |
| FUT-006 | Exam pass rate survey integration | ⬜ | |
| FUT-007 | Dashboard V1 removal (after V2 stable) | ⬜ | |

---

## Completed Tasks

| ID | Task | Completed | Notes |
|----|------|-----------|-------|
| DONE-001 | Next.js 16 App Router scaffold | 2026-07 | |
| DONE-002 | Dark theme + glassmorphism design system | 2026-07 | |
| DONE-003 | App shell (sidebar, header, theme) | 2026-07 | |
| DONE-004 | 13 learner routes with mock data | 2026-07 | |
| DONE-005 | CFM mock dataset + cfmService | 2026-07 | |
| DONE-006 | Dashboard V1 components | 2026-07 | |
| DONE-007 | Dashboard V2 (premium SaaS dashboard) | 2026-07 | |
| DONE-008 | Framer Motion integration | 2026-07 | |
| DONE-009 | Health check API | 2026-07 | |
| DONE-010 | Documentation system (`/docs`) | 2026-07 | |

---

## Sprint Planning Template

```markdown
## Sprint [N] — [Date Range]
**Goal:** [One sentence sprint goal]

### Committed (P0)
- [ ] TASK-ID: Description

### Stretch (P1)
- [ ] TASK-ID: Description

### Done this sprint
- [x] TASK-ID: Description
```

---

## Related Documents

- [ROADMAP.md](./ROADMAP.md) — Phase timeline  
- [CHANGELOG.md](./CHANGELOG.md) — Completed work history  
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Technical context  
