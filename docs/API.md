# ExamPilot AI — API Specification

**Last updated:** July 2026  
**Status:** Scaffold — only health check implemented

---

## Overview

ExamPilot AI uses **Next.js Route Handlers** (`app/api/`) for backend endpoints. The service layer (`services/`) will transition from mock imports to `fetch()` calls against these routes.

**Base URL:** `{APP_URL}/api`  
**Default:** `http://localhost:3000/api`

---

## Conventions (Planned)

| Convention | Standard |
|------------|----------|
| Format | JSON request/response bodies |
| Auth | Bearer token (JWT) in `Authorization` header |
| Errors | `{ error: string, code: string, details?: unknown }` |
| Pagination | `{ data: T[], meta: { page, limit, total } }` |
| Validation | Zod schemas shared between API and client |
| Versioning | Path-based (`/api/v1/...`) when breaking changes occur |

---

## Implemented Endpoints

### Health Check

```
GET /api/health
```

**Auth:** None  
**File:** `app/api/health/route.ts`

**Response `200`:**
```json
{
  "status": "ok",
  "service": "exampilot-ai",
  "timestamp": "2026-07-25T08:30:00.000Z"
}
```

**Usage:** Load balancer probes, deployment pipeline verification.

---

## Planned Endpoints

### Authentication

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/auth/register` | Create account |
| `POST` | `/api/auth/login` | Email/password login |
| `POST` | `/api/auth/logout` | Invalidate session |
| `GET` | `/api/auth/me` | Current user profile |

**Maps to:** `userService.getCurrentUser()`

---

### User & Preferences

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/user/profile` | Get user profile |
| `PATCH` | `/api/user/profile` | Update name, exam date, certification |
| `GET` | `/api/user/preferences` | Theme, notifications, weekly goal |
| `PATCH` | `/api/user/preferences` | Update preferences |
| `GET` | `/api/user/stats` | Dashboard stats aggregate |

**Response `GET /api/user/stats`:**
```json
{
  "readinessScore": 72,
  "readinessTrend": 5,
  "studyStreak": 14,
  "longestStreak": 21,
  "totalStudyHours": 86,
  "questionsAnswered": 1247,
  "mockExamsCompleted": 8,
  "overallProgress": 68,
  "weeklyGoalHours": 12,
  "weeklyCompletedHours": 9.5
}
```

Maps to: `DashboardStats` type

---

### Certification Content

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/certifications` | List supported certifications |
| `GET` | `/api/certifications/:id/domains` | Domains for a cert |
| `GET` | `/api/certifications/:id/topics` | Topics with user mastery |
| `GET` | `/api/certifications/:id/modules` | Study modules + progress |

**Maps to:** `cfmService.getDomains()`, `getTopics()`, `getStudyModules()`

---

### Practice & Sessions

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/sessions/practice` | Start practice session |
| `POST` | `/api/sessions/practice/:id/answer` | Submit answer |
| `POST` | `/api/sessions/practice/:id/complete` | Finish session |
| `GET` | `/api/sessions/recent` | Recent activity feed |

**Request `POST /api/sessions/practice`:**
```json
{
  "topicId": "cf-1",
  "questionCount": 25
}
```

**Response:**
```json
{
  "sessionId": "uuid",
  "questions": [ /* Question[] */ ],
  "startedAt": "ISO8601"
}
```

---

### Mock Exams

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/mock-exams` | List available mock exams |
| `POST` | `/api/mock-exams/:id/start` | Begin timed mock exam |
| `POST` | `/api/mock-exams/:id/submit` | Submit completed exam |
| `GET` | `/api/mock-exams/:id/results/:attemptId` | Detailed results |

**Maps to:** `cfmService.getMockExams()`

---

### Mistake Bank

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/mistakes` | List user mistakes |
| `GET` | `/api/mistakes/:id` | Single mistake detail |
| `POST` | `/api/mistakes/:id/review` | Mark as reviewed |

**Maps to:** `cfmService.getMistakes()`

---

### Flashcards

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/flashcards/due` | Cards due for review (SRS) |
| `POST` | `/api/flashcards/:id/review` | Submit review quality (0–5) |
| `GET` | `/api/flashcards` | All flashcards for topic |

**Maps to:** `cfmService.getFlashcards()`

---

### Study Planner

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/study-plan` | Upcoming plan items |
| `POST` | `/api/study-plan` | Create plan item |
| `PATCH` | `/api/study-plan/:id` | Update/complete item |
| `DELETE` | `/api/study-plan/:id` | Remove plan item |

**Maps to:** `cfmService.getUpcomingStudyPlan()`

---

### Analytics

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/analytics` | Full analytics payload |
| `GET` | `/api/analytics/weekly-scores` | Mock exam score trend |
| `GET` | `/api/analytics/study-time` | Daily study hours |
| `GET` | `/api/analytics/domains` | Domain mastery breakdown |

**Response `GET /api/analytics`:**
```json
{
  "weeklyScores": [{ "week": "W1", "score": 58 }],
  "domainMastery": [{ "domain": "Decision Analysis", "mastery": 62 }],
  "studyTimeByDay": [{ "day": "Mon", "hours": 1.5 }]
}
```

Maps to: `AnalyticsData` type

---

### Achievements

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/achievements` | All achievements + user progress |
| `POST` | `/api/achievements/check` | Trigger achievement evaluation |

**Maps to:** `cfmService.getAchievements()`

---

### AI Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/ai/tutor` | AI Tutor chat message |
| `POST` | `/api/ai/mentor/plan` | Generate study plan |
| `POST` | `/api/ai/coach/recommendations` | Daily coaching insights |
| `GET` | `/api/ai/conversations/:id` | Conversation history |

See [AI_ENGINE.md](./AI_ENGINE.md) for AI endpoint details.

**Request `POST /api/ai/tutor`:**
```json
{
  "question": "Explain NPV vs IRR",
  "topicId": "da-1",
  "certificationId": "cfm",
  "conversationId": "uuid-optional"
}
```

**Response (streaming planned):**
```json
{
  "role": "assistant",
  "content": "NPV (Net Present Value) measures...",
  "conversationId": "uuid"
}
```

**Maps to:** `aiService.askTutor()`

---

## Service → API Mapping

| Service Method | Future Endpoint |
|----------------|-----------------|
| `cfmService.getUserProfile()` | `GET /api/user/profile` |
| `cfmService.getDashboardStats()` | `GET /api/user/stats` |
| `cfmService.getTopics()` | `GET /api/certifications/cfm/topics` |
| `cfmService.getStudyModules()` | `GET /api/certifications/cfm/modules` |
| `cfmService.getMockExams()` | `GET /api/mock-exams` |
| `cfmService.getMistakes()` | `GET /api/mistakes` |
| `cfmService.getFlashcards()` | `GET /api/flashcards` |
| `cfmService.getUpcomingStudyPlan()` | `GET /api/study-plan` |
| `cfmService.getAnalytics()` | `GET /api/analytics` |
| `cfmService.getAchievements()` | `GET /api/achievements` |
| `cfmService.getRecentActivity()` | `GET /api/sessions/recent` |
| `aiService.askTutor()` | `POST /api/ai/tutor` |

---

## Error Codes (Planned)

| Code | HTTP | Description |
|------|------|-------------|
| `UNAUTHORIZED` | 401 | Missing or invalid auth token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 422 | Request body failed validation |
| `RATE_LIMITED` | 429 | Too many requests (AI endpoints) |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

## Environment Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `NEXT_PUBLIC_APP_URL` | No | Public app URL (default: localhost:3000) |
| `DATABASE_URL` | Phase 1 | PostgreSQL connection string |
| `AI_API_KEY` | Phase 2 | LLM provider API key |
| `NEXTAUTH_SECRET` | Phase 1 | Auth session encryption |

Defined in: `config/env.ts`

---

## Related Documents

- [ARCHITECTURE.md](./ARCHITECTURE.md)  
- [DATABASE.md](./DATABASE.md)  
- [AI_ENGINE.md](./AI_ENGINE.md)  
