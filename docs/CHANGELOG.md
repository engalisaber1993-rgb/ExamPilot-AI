# ExamPilot AI — Changelog

All notable changes to this project are documented in this file.

Format based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).  
Versioning follows [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Planned
- PostgreSQL database integration
- User authentication
- AI Tutor LLM backend
- Practice session engine
- Mock exam simulation
- Spaced repetition for flashcards

---

## [0.1.0] — 2026-07-25

Initial prototype release — fully navigable learner UI with CFM mock data.

### Added

#### Platform & Architecture
- Next.js 16 App Router with React 19 and TypeScript 5
- Feature-sliced architecture (`features/`, `services/`, `types/`)
- Service layer abstraction (`cfmService`, `userService`, `aiService`)
- CFM mock dataset with 12 topics, 8 domains, 6 modules, 4 mock exams
- Platform-agnostic domain types in `types/`
- Certification registry in `config/certifications.ts`
- Route constants in `constants/routes.ts` for deep link support
- Health check API at `GET /api/health`

#### App Shell
- Collapsible sidebar with 13 navigation items
- Mobile drawer navigation with overlay
- Sticky header with search placeholder, notifications, theme toggle
- Dark-first theme via `next-themes` with light mode support
- Gradient background with ambient blur orbs

#### Learner Routes (13 pages)
- `/` — Dashboard V2
- `/study` — Study modules
- `/practice` — Topic practice grid
- `/mock-exams` — Mock exam catalog
- `/ai-tutor` — Chat UI (sample conversation)
- `/ai-mentor` — Static insights + weak topic recommendations
- `/mistake-bank` — Missed question review
- `/flashcards` — Flip-card study (client-side)
- `/knowledge-map` — Domain-grouped mastery map
- `/analytics` — Weekly scores and study time charts
- `/achievements` — Badge collection
- `/study-planner` — Upcoming sessions and goals
- `/settings` — Profile and preferences UI
- `/admin` — Admin panel scaffold

#### Dashboard V1
- Hero section with readiness ring and pass probability
- Statistics cards, today's study plan, domain progress
- AI Coach (rule-based), recent activity, upcoming mock exam
- Achievements preview, quick actions
- Legacy widgets: WelcomeCard, ProgressCard, StudyStreak, WeakTopics, StrongTopics

#### Dashboard V2
- Premium hero with large countdown ring, readiness ring, speedometer gauge
- Animated statistics with count-up counters (Framer Motion)
- Today's Mission card with XP rewards and checklist
- AI Coach V2 with priority-ranked recommendations
- Weekly study activity chart with animated bars
- Domain mastery cards with sparklines and status labels
- Premium achievement badges with float animation
- Quick action cards with hover lift and arrow affordances

#### UI & Design System
- Tailwind CSS v4 with CSS custom property tokens
- Glassmorphism surfaces (`GlassCard`, `AnimatedGlassCard`)
- shadcn-style Radix UI components (Button, Badge, Card, Progress, etc.)
- Framer Motion animation presets
- Geist Sans + Geist Mono fonts
- Semantic badge variants (success, warning, danger)

#### Documentation
- `/docs` folder with project documentation system
- PROJECT_VISION, ROADMAP, ARCHITECTURE, FEATURES, UI_GUIDELINES
- DATABASE, API, AI_ENGINE, CHANGELOG, TASKS

### Known Limitations
- No database — all data is static mock TypeScript
- No authentication — single hardcoded user persona (Alex Morgan)
- No live AI — tutor returns placeholder; mentor uses static insights
- Practice and mock exam sessions cannot be started
- Flashcards have no spaced repetition algorithm
- Settings are non-persistent
- Search, notifications, and admin panel are UI-only
- Deprecated import paths remain for backward compatibility

---

## Version History

| Version | Date | Summary |
|---------|------|---------|
| 0.1.0 | 2026-07-25 | Initial prototype with Dashboard V2 |

---

## Related Documents

- [ROADMAP.md](./ROADMAP.md) — Future releases  
- [TASKS.md](./TASKS.md) — Active backlog  
