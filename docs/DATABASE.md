# ExamPilot AI — Database Design

**Last updated:** July 2026  
**Status:** Planned — no database exists today

---

## Current State

ExamPilot AI has **no database**. All data is served from static TypeScript mock files:

```
data/mock/cfm/index.ts  →  cfmService  →  UI
```

Domain types in `types/` define the **target schema shape** that a future database should implement.

---

## Recommended Stack

| Component | Recommendation | Rationale |
|-----------|---------------|-----------|
| Database | **PostgreSQL** | Relational integrity for users, sessions, questions |
| ORM | **Prisma** or **Drizzle** | Type-safe queries, migration management |
| Hosting | **Neon**, **Supabase**, or **Railway** | Managed Postgres with connection pooling |
| Cache | **Redis** (Phase 4) | Session cache, rate limiting, AI response cache |
| File storage | **S3 / R2** (Phase 3) | Study module media, exports |

---

## Entity-Relationship Overview

```
┌──────────────┐     ┌──────────────────┐     ┌──────────────┐
│    User      │────►│  Certification   │────►│   Domain     │
└──────┬───────┘     └──────────────────┘     └──────┬───────┘
       │                                              │
       │         ┌──────────────────┐                 │
       ├────────►│  StudySession    │                 │
       │         └──────────────────┘                 │
       │                                              │
       ├────────►│  UserProgress    │◄────────────────┘
       │         └──────────────────┘
       │
       ├────────►│  StudyPlanItem   │
       │
       ├────────►│  Achievement     │
       │
       └────────►│  AiConversation  │
```

---

## Core Tables

### `users`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `email` | VARCHAR UNIQUE | Auth provider email |
| `name` | VARCHAR | Display name |
| `avatar_initials` | VARCHAR(2) | Fallback avatar |
| `certification_id` | FK → certifications | Active cert track |
| `exam_date` | DATE | Target exam date |
| `member_since` | TIMESTAMP | Account creation |
| `created_at` | TIMESTAMP | |
| `updated_at` | TIMESTAMP | |

Maps to: `UserProfile` type

---

### `certifications`

| Column | Type | Notes |
|--------|------|-------|
| `id` | VARCHAR PK | e.g. `"cfm"` |
| `slug` | VARCHAR UNIQUE | URL-safe identifier |
| `name` | VARCHAR | Full name |
| `short_name` | VARCHAR | Abbreviation |
| `description` | TEXT | |
| `default_exam_date` | DATE NULL | Optional default |

Maps to: `CertificationConfig` type  
Seed from: `config/certifications.ts`

---

### `domains`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `certification_id` | FK → certifications | |
| `name` | VARCHAR | e.g. "Decision Analysis" |
| `sort_order` | INT | Display order |

Seed from: `cfmDomains` array (8 domains)

---

### `topics`

| Column | Type | Notes |
|--------|------|-------|
| `id` | VARCHAR PK | e.g. `"fp-1"` |
| `domain_id` | FK → domains | |
| `name` | VARCHAR | |
| `total_questions` | INT | Question bank size |

Maps to: `Topic` (static fields). Mastery is per-user in `user_topic_progress`.

---

### `user_topic_progress`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | FK → users | |
| `topic_id` | FK → topics | |
| `mastery` | INT | 0–100 |
| `questions_answered` | INT | |
| `last_practiced_at` | TIMESTAMP NULL | |

Composite unique: `(user_id, topic_id)`

---

### `questions`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `topic_id` | FK → topics | |
| `stem` | TEXT | Question text |
| `choices` | JSONB | Array of choice objects |
| `correct_choice_id` | VARCHAR | |
| `explanation` | TEXT | |
| `difficulty` | ENUM | easy, medium, hard |
| `is_active` | BOOLEAN | Soft delete |

---

### `study_sessions`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | FK → users | |
| `type` | ENUM | practice, mock_exam, flashcard, study, review |
| `topic_id` | FK NULL → topics | |
| `mock_exam_id` | FK NULL → mock_exams | |
| `score` | INT NULL | 0–100 |
| `duration_minutes` | INT | |
| `started_at` | TIMESTAMP | |
| `completed_at` | TIMESTAMP NULL | |

Maps to: `Activity` type

---

### `session_answers`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `session_id` | FK → study_sessions | |
| `question_id` | FK → questions | |
| `selected_choice_id` | VARCHAR | |
| `is_correct` | BOOLEAN | |
| `time_spent_seconds` | INT | |

Populates: `mistakes` when `is_correct = false`

---

### `mistakes`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | FK → users | |
| `question_id` | FK → questions | |
| `your_answer` | TEXT | |
| `correct_answer` | TEXT | |
| `explanation` | TEXT | Denormalized for display |
| `reviewed_at` | TIMESTAMP NULL | |
| `created_at` | TIMESTAMP | |

Maps to: `Mistake` type

---

### `mock_exams`

| Column | Type | Notes |
|--------|------|-------|
| `id` | VARCHAR PK | |
| `certification_id` | FK → certifications | |
| `title` | VARCHAR | |
| `questions_count` | INT | |
| `duration_minutes` | INT | |
| `difficulty` | ENUM | standard, challenging, adaptive |
| `is_active` | BOOLEAN | |

---

### `user_mock_exam_attempts`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | FK → users | |
| `mock_exam_id` | FK → mock_exams | |
| `score` | INT | Best or per-attempt |
| `attempts` | INT | Count |
| `best_score` | INT NULL | |
| `last_attempted_at` | TIMESTAMP | |

---

### `flashcards`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `topic_id` | FK → topics | |
| `front` | TEXT | |
| `back` | TEXT | |
| `difficulty` | ENUM | easy, medium, hard |

---

### `user_flashcard_progress`

SRS scheduling fields (Phase 3):

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | FK → users | |
| `flashcard_id` | FK → flashcards | |
| `ease_factor` | DECIMAL | SM-2 ease |
| `interval_days` | INT | |
| `repetitions` | INT | |
| `next_review_at` | TIMESTAMP | |
| `last_reviewed_at` | TIMESTAMP NULL | |

---

### `study_modules`

| Column | Type | Notes |
|--------|------|-------|
| `id` | VARCHAR PK | |
| `domain_id` | FK → domains | |
| `title` | VARCHAR | |
| `lessons_count` | INT | |
| `duration_label` | VARCHAR | e.g. "4h 30m" |

---

### `user_module_progress`

| Column | Type | Notes |
|--------|------|-------|
| `user_id` | FK → users | |
| `module_id` | FK → study_modules | |
| `completed_lessons` | INT | |
| Composite PK | `(user_id, module_id)` | |

---

### `study_plan_items`

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | FK → users | |
| `title` | VARCHAR | |
| `topic_id` | FK NULL → topics | |
| `duration_minutes` | INT | |
| `scheduled_at` | TIMESTAMP | |
| `completed` | BOOLEAN | Default false |

Maps to: `StudyPlanItem` type

---

### `achievements`

| Column | Type | Notes |
|--------|------|-------|
| `id` | VARCHAR PK | |
| `certification_id` | FK NULL | Cert-specific or global |
| `title` | VARCHAR | |
| `description` | TEXT | |
| `icon` | VARCHAR | Emoji or icon key |
| `criteria` | JSONB | Rule definition |

---

### `user_achievements`

| Column | Type | Notes |
|--------|------|-------|
| `user_id` | FK → users | |
| `achievement_id` | FK → achievements | |
| `unlocked_at` | TIMESTAMP NULL | NULL = in progress |
| `progress` | INT NULL | 0–100 for partial |
| Composite PK | `(user_id, achievement_id)` | |

---

### `user_stats` (Aggregated)

Denormalized dashboard stats, updated by background jobs:

| Column | Type | Notes |
|--------|------|-------|
| `user_id` | FK PK → users | |
| `readiness_score` | INT | |
| `readiness_trend` | INT | Weekly delta |
| `study_streak` | INT | |
| `longest_streak` | INT | |
| `total_study_hours` | DECIMAL | |
| `questions_answered` | INT | |
| `mock_exams_completed` | INT | |
| `overall_progress` | INT | |
| `weekly_goal_hours` | DECIMAL | |
| `weekly_completed_hours` | DECIMAL | |
| `updated_at` | TIMESTAMP | |

Maps to: `DashboardStats` type

---

### `analytics_snapshots`

Weekly rollups for charts:

| Column | Type | Notes |
|--------|------|-------|
| `id` | UUID PK | |
| `user_id` | FK → users | |
| `week_label` | VARCHAR | e.g. "W8" |
| `mock_exam_score` | INT NULL | |
| `study_hours` | DECIMAL | |
| `recorded_at` | TIMESTAMP | |

---

## Indexing Strategy

| Table | Index | Purpose |
|-------|-------|---------|
| `user_topic_progress` | `(user_id, topic_id)` UNIQUE | Fast mastery lookups |
| `study_sessions` | `(user_id, started_at DESC)` | Recent activity feed |
| `mistakes` | `(user_id, created_at DESC)` | Mistake bank ordering |
| `study_plan_items` | `(user_id, scheduled_at)` | Planner queries |
| `user_flashcard_progress` | `(user_id, next_review_at)` | SRS due cards |
| `questions` | `(topic_id, is_active)` | Practice session generation |

---

## Migration Strategy

1. **Define Prisma schema** from types in `types/`  
2. **Seed script** from `data/mock/cfm/index.ts`  
3. **Update `cfmService`** to query DB instead of mock imports  
4. **Keep mock data** for development/Storybook fallback  
5. **Add migration CI step** — `prisma migrate deploy` on deploy  

---

## Related Documents

- [ARCHITECTURE.md](./ARCHITECTURE.md)  
- [API.md](./API.md)  
- [ROADMAP.md](./ROADMAP.md) — Phase 1 database deliverables  
