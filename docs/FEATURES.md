# ExamPilot AI — Feature Inventory

**Last updated:** July 2026  
**Version:** 0.1.0

---

## Feature Status Legend

| Symbol | Meaning |
|--------|---------|
| ✅ | Implemented (UI functional with mock data) |
| 🔶 | Partial / scaffold only |
| ❌ | Not started |

---

## Route Map

| Route | Page | Status | Description |
|-------|------|--------|-------------|
| `/` | Dashboard | ✅ | Dashboard V2 — premium AI learning home |
| `/study` | Study Modules | ✅ | 6 CFM modules with progress bars |
| `/practice` | Practice | ✅ | Daily challenge CTA + 12 topic cards |
| `/mock-exams` | Mock Exams | ✅ | 4 mock exams with stats summary |
| `/ai-tutor` | AI Tutor | 🔶 | Chat UI with hardcoded sample conversation |
| `/ai-mentor` | AI Mentor | 🔶 | Static insights + weak-topic recommendations |
| `/mistake-bank` | Mistake Bank | ✅ | 3 mistakes with Q/A/explanation |
| `/flashcards` | Flashcards | 🔶 | Flip/navigate 5 cards (no SRS algorithm) |
| `/knowledge-map` | Knowledge Map | ✅ | 8 domain groups with mastery color coding |
| `/analytics` | Analytics | ✅ | Weekly scores + study time bar charts |
| `/achievements` | Achievements | ✅ | 8 badges (5 unlocked, 3 in progress) |
| `/study-planner` | Study Planner | ✅ | 4 upcoming sessions, weekly goal, countdown |
| `/settings` | Settings | 🔶 | Profile/goals/theme UI (non-persistent) |
| `/admin` | Admin Panel | 🔶 | Placeholder page only |
| `/api/health` | Health Check | ✅ | JSON status endpoint |

---

## Dashboard

### Dashboard V2 (Active) ✅

Located at `features/dashboard/v2/`. Composed on home page (`app/(main)/page.tsx`).

| Section | Component | Description |
|---------|-----------|-------------|
| Hero | `HeroV2` | Welcome, certification, streak, dual CTAs |
| Countdown Ring | `CountdownRing` | Large circular days-until-exam gauge |
| Readiness Ring | `ReadinessRing` | Animated readiness score (0–100) |
| Speedometer | `SpeedometerGauge` | Pass probability semicircle gauge |
| Statistics | `AnimatedStatisticsV2` | 5 count-up stat cards |
| Today's Mission | `TodaysMissionV2` | Duolingo-style daily checklist + XP |
| AI Coach | `AICoachV2` | Priority-ranked recommendations |
| Weekly Chart | `WeeklyActivityChartV2` | Animated study time bar chart |
| Domain Progress | `DomainProgressV2` | 8 gradient mastery cards |
| Achievements | `AchievementsV2` | Premium badge preview |
| Quick Actions | `QuickActionsV2` | 6 linked action cards |

### Dashboard V1 (Legacy) ✅

Located at `features/dashboard/components/`. Exported but not used on home page.

Includes: `HeroSection`, `StatisticsCards`, `TodaysStudyPlan`, `DomainProgress`, `AICoach`, `RecentActivity`, `UpcomingMockExam`, `AchievementsPreview`, `QuickActions`, plus legacy widgets (`WelcomeCard`, `ProgressCard`, `ReadinessScore`, `StudyStreak`, `WeakTopics`, `StrongTopics`).

---

## Learning Features

### Study Modules ✅

- **Route:** `/study`
- **Data:** `cfmService.getStudyModules()` — 6 modules
- **UI:** Module cards with domain badge, lesson progress, duration
- **Gap:** "Continue Module" links are placeholders (`#`)

### Practice ✅ / 🔶

- **Route:** `/practice`
- **Data:** `cfmService.getTopics()` — 12 topics with mastery
- **UI:** Daily challenge banner + topic grid with progress bars
- **Gap:** Cannot start an actual practice session

### Mock Exams ✅ / 🔶

- **Route:** `/mock-exams`
- **Data:** `cfmService.getMockExams()` — 4 exams
- **UI:** Exam cards with difficulty, duration, best score, attempts
- **Gap:** Cannot launch timed mock exam simulation

### Flashcards 🔶

- **Route:** `/flashcards`
- **Data:** `cfmService.getFlashcards()` — 5 cards
- **UI:** Client-side flip, prev/next navigation, difficulty badge
- **Gap:** No spaced repetition scheduling (SM-2 / FSRS)

### Mistake Bank ✅

- **Route:** `/mistake-bank`
- **Data:** `cfmService.getMistakes()` — 3 records
- **UI:** Question, your answer, correct answer, explanation, topic, date
- **Gap:** Not auto-populated from practice sessions

---

## AI Features

### AI Tutor 🔶

- **Route:** `/ai-tutor`
- **UI:** Chat interface with sample conversation
- **Backend:** `aiService.askTutor()` returns static placeholder
- **Gap:** No LLM integration, no streaming, no topic context

### AI Mentor 🔶

- **Route:** `/ai-mentor`
- **UI:** Static insight cards + weak topic recommendations
- **Data:** Hardcoded `mentorInsights` array in page file
- **Gap:** No personalized plan generation

### AI Coach (Dashboard) ✅

- **Location:** Dashboard V2 `AICoachV2`
- **Logic:** Rule-based recommendations from weak topics + readiness score
- **Gap:** Not LLM-powered yet

See [AI_ENGINE.md](./AI_ENGINE.md) for AI roadmap.

---

## Analytics & Progress

### Analytics ✅

- **Route:** `/analytics`
- **Data:** `cfmService.getAnalytics()` + `getDashboardStats()`
- **UI:** Weekly mock exam score bars, daily study time bars, domain breakdown
- **Implementation:** CSS height-based charts (no chart library)

### Knowledge Map ✅

- **Route:** `/knowledge-map`
- **Data:** `cfmService.getTopics()` grouped by domain
- **UI:** 8 domain sections with color-coded mastery (green/amber/red)

### Achievements ✅

- **Route:** `/achievements`
- **Data:** `cfmService.getAchievements()` — 8 achievements
- **UI:** Unlocked badges + in-progress with progress bars
- **Dashboard preview:** `AchievementsV2` shows recent + in-progress subset

### Study Planner ✅

- **Route:** `/study-planner`
- **Data:** `cfmService.getUpcomingStudyPlan()` — 4 items
- **UI:** Scheduled sessions, weekly goal progress, exam countdown
- **Gap:** Cannot create/edit/delete plan items

---

## User & Settings

### User Profile 🔶

- **Data:** `userService.getCurrentUser()` → mock Alex Morgan persona
- **Fields:** name, email, certification, examDate, avatarInitials, memberSince
- **Gap:** No authentication; single hardcoded user

### Settings 🔶

- **Route:** `/settings`
- **UI:** Profile fields, study goals, theme toggle, notification switches
- **Gap:** All inputs use `defaultValue`; Save/Export/Reset buttons non-functional
- **Note:** Copy claims "stored locally" but data is static mocks

---

## App Shell ✅

| Component | Location | Features |
|-----------|----------|----------|
| `AppShell` | `features/shell/components/app-shell.tsx` | Gradient background, layout grid |
| `Sidebar` | `features/shell/components/sidebar.tsx` | 13 nav items, collapse, mobile drawer |
| `Header` | `features/shell/components/header.tsx` | Search (placeholder), notifications, theme, avatar |
| `ThemeProvider` | `features/shell/components/theme-provider.tsx` | Dark default, system preference |
| `ThemeToggle` | `features/shell/components/theme-toggle.tsx` | Light/dark switch |

---

## Computed Dashboard Metrics

Defined in `features/dashboard/lib/dashboard-metrics.ts`:

| Function | Formula / Logic |
|----------|----------------|
| `getDaysUntilExam()` | Ceiling days between now and exam date |
| `getPassProbability()` | `min(95, max(5, readiness × 0.88 + trend × 0.5))` |
| `getAccuracy()` | Weighted average topic mastery by questions answered |
| `getXpEarned()` | `questions × 8 + streak × 100 + mockExams × 500` |
| `getTodaysStudyPlan()` | Filters plan items to today's date |
| `getNextMockExamPlan()` | Next mock from plan or mock exam list |

---

## CFM Content Summary

| Entity | Count | Source |
|--------|-------|--------|
| Domains | 8 | `cfmDomains` |
| Topics | 12 | `topics` |
| Study Modules | 6 | `studyModules` |
| Mock Exams | 4 | `mockExams` |
| Flashcards | 5 | `flashcards` |
| Mistakes | 3 | `mistakes` |
| Achievements | 8 | `achievements` |
| Study Plan Items | 4 | `upcomingStudyPlan` |
| Recent Activities | 5 | `recentActivity` |

---

## Mock Persona

| Field | Value |
|-------|-------|
| Name | Alex Morgan |
| Email | alex.morgan@email.com |
| Certification | Certified Financial Manager (CFM) |
| Exam Date | September 15, 2026 |
| Readiness | 72% (+5% weekly trend) |
| Streak | 14 days (best: 21) |
| Questions Answered | 1,247 |
| Weakest Topic | COSO Internal Control (41%) |

---

## Related Documents

- [PROJECT_VISION.md](./PROJECT_VISION.md)  
- [ROADMAP.md](./ROADMAP.md)  
- [ARCHITECTURE.md](./ARCHITECTURE.md)  
- [AI_ENGINE.md](./AI_ENGINE.md)  
