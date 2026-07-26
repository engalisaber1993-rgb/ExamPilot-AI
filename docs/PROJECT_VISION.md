# ExamPilot AI — Project Vision

**Version:** 0.1.0  
**Last updated:** July 2026  
**Status:** Prototype / UI shell with mock data

---

## Mission

ExamPilot AI is an **AI-powered professional certification exam preparation platform** that helps learners pass high-stakes credentialing exams through personalized study paths, adaptive practice, intelligent coaching, and measurable readiness tracking.

We combine the rigor of exam prep leaders (UWorld, Becker) with the product quality of modern SaaS (Linear, Stripe) and the engagement mechanics of learning apps (Duolingo)—all grounded in domain-specific content and AI-assisted guidance.

---

## Problem Statement

Professional certification candidates face:

- **Overwhelming syllabus breadth** across multiple exam domains
- **Unclear readiness** — knowing when they are truly prepared to sit the exam
- **Inefficient study time** — repeating strong areas while neglecting weak ones
- **Fragmented tools** — separate apps for questions, flashcards, scheduling, and tutoring
- **Limited personalization** — generic study plans that ignore individual performance patterns

ExamPilot AI addresses these by unifying study, practice, assessment, analytics, and AI coaching in a single platform with a clear readiness model.

---

## Target Users

| Persona | Description |
|---------|-------------|
| **Certification Candidate** | Working professional preparing for CFM, CMA, CPA, or similar exams within a fixed timeline |
| **Career Switcher** | Learner entering finance/accounting who needs structured, exam-aligned preparation |
| **Returning Candidate** | Retaker focused on weak domains and mock exam performance improvement |
| **Admin / Content Manager** *(future)* | Internal team managing question banks, modules, and certification tracks |

---

## Initial Certification Focus

**Certified Financial Manager (CFM)** — IMA credential covering eight domains:

1. Financial Planning & Analysis  
2. Cost Management & Strategy  
3. Decision Analysis  
4. Professional Ethics  
5. Corporate Finance  
6. Risk Management  
7. Performance Management  
8. Internal Controls  

The platform architecture supports **multi-certification expansion** via a certification registry (`config/certifications.ts`) and per-certification service modules (`services/certifications/`).

---

## Core Value Propositions

### 1. Exam Readiness Intelligence
A composite readiness score, pass probability estimate, and domain-level mastery map give learners objective feedback on exam preparedness—not just activity metrics.

### 2. AI-Powered Coaching
Rule-based recommendations today; LLM-powered tutor and mentor experiences planned. AI surfaces weak topics, suggests next actions, and adapts guidance to the learner's timeline.

### 3. Unified Learning Loop
```
Study → Practice → Review Mistakes → Flashcards → Mock Exam → Analytics → Adjust Plan
```

All stages live in one application with consistent navigation and shared progress data.

### 4. Premium Learner Experience
Dark-first glassmorphism UI, Framer Motion micro-interactions, and Dashboard V2 deliver a world-class SaaS feel that builds trust and daily engagement.

### 5. Platform-Agnostic Architecture
Domain types, services, and business logic are separated from UI so web, admin, and future mobile clients can share the same core layer.

---

## Product Principles

1. **Readiness over activity** — Optimize for exam pass probability, not vanity metrics  
2. **Show the next best action** — Every screen should answer "what should I do now?"  
3. **Domain-aware everything** — Content, analytics, and AI must respect certification structure  
4. **Progressive disclosure** — Dashboard summary → drill-down pages → session detail  
5. **Production quality from day one** — TypeScript strictness, service abstractions, reusable components  
6. **Mock-first, API-ready** — Ship UI and UX with mock data; swap services for real backends without rewrites  

---

## Success Metrics (Future)

| Metric | Target |
|--------|--------|
| Weekly active study days | ≥ 4 days/week per active user |
| Readiness score improvement | +10 points/month for engaged users |
| Mock exam completion rate | ≥ 80% of scheduled mocks attempted |
| Mistake bank revisit rate | ≥ 60% of missed questions reviewed within 7 days |
| Exam pass rate | Track vs. platform average (post-launch) |

---

## Current State (v0.1.0)

The application is a **fully navigable learner shell** with:

- 13 learner routes + admin scaffold  
- Dashboard V2 (premium AI learning dashboard)  
- CFM mock dataset (~500 lines of seed data)  
- Service layer abstracting data access  
- No authentication, database, or live AI backend yet  

See [ROADMAP.md](./ROADMAP.md) for phased delivery plan and [FEATURES.md](./FEATURES.md) for implemented vs. planned capabilities.

---

## Long-Term Vision

ExamPilot AI becomes the **default AI copilot for professional certification**—supporting multiple credentials, institutional B2B licensing, adaptive question engines, spaced repetition algorithms, and verifiable readiness certification before exam registration.

---

## Related Documents

- [ROADMAP.md](./ROADMAP.md) — Phased delivery plan  
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Technical system design  
- [FEATURES.md](./FEATURES.md) — Feature inventory  
- [AI_ENGINE.md](./AI_ENGINE.md) — AI strategy and implementation plan  
