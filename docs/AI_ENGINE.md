# ExamPilot AI — AI Engine

**Last updated:** July 2026  
**Status:** Scaffold — rule-based coaching only; no LLM integration

---

## Overview

The AI Engine powers three learner-facing capabilities:

| Capability | Location | Status |
|------------|----------|--------|
| **AI Tutor** | `/ai-tutor` | 🔶 Chat UI; placeholder responses |
| **AI Mentor** | `/ai-mentor` | 🔶 Static insights array |
| **AI Coach** | Dashboard V2 | ✅ Rule-based recommendations |

All AI logic is isolated in `services/ai/` to keep React components testable and enable mobile reuse.

---

## Design Principles

1. **Service-first** — Components call `aiService`, never LLM providers directly  
2. **Certification-aware** — Prompts include cert context, domain, and topic metadata  
3. **Grounded responses** — RAG over official study content; cite sources when possible  
4. **Safety guardrails** — System prompts prevent exam fraud assistance (e.g., live exam answers)  
5. **Streaming UX** — Tutor chat streams tokens for perceived responsiveness  
6. **Cost control** — Rate limits, token budgets, response caching per user  

---

## Current Implementation

### AI Service Scaffold

**File:** `services/ai/ai.service.ts`

```typescript
export type AiChatMessage = {
  role: "user" | "assistant" | "system";
  content: string;
};

export type AiTutorRequest = {
  question: string;
  topicId?: string;
  certificationId?: string;
};

export const aiService = {
  async askTutor(_request: AiTutorRequest): Promise<AiChatMessage> {
    return {
      role: "assistant",
      content: "AI tutor responses will be available once the API is connected.",
    };
  },
};
```

### AI Tutor Page

**File:** `app/(main)/ai-tutor/page.tsx`  
**Type:** Client Component

- Renders chat message list with hardcoded sample conversation  
- Text input + send button (non-functional against backend)  
- Topic context selector (UI only)

### AI Mentor Page

**File:** `app/(main)/ai-mentor/page.tsx`  
**Type:** Server Component

- Static `mentorInsights` array defined in page file  
- Weak topic recommendations from `cfmService.getWeakTopics()`  
- No LLM generation

### AI Coach (Dashboard V2)

**File:** `features/dashboard/v2/components/ai-coach-v2.tsx`  
**Type:** Client Component

Rule-based recommendation engine in `buildRecommendations()`:

| Priority | Trigger | Action |
|----------|---------|--------|
| **High** | Weakest topic mastery | Link to `/practice` |
| **Medium** | Readiness < 85% | Link to `/mock-exams` |
| **Medium** | Second weakest topic | Link to `/flashcards` |
| **Low** | Always | Link to `/ai-mentor` |

Inputs: `cfmService.getWeakTopics()`, `cfmService.getDashboardStats()`

---

## Target Architecture (Phase 2)

```
┌─────────────┐     ┌──────────────────┐     ┌─────────────────┐
│  UI Layer   │────►│  aiService       │────►│  /api/ai/*      │
│  (React)    │     │  (client/server) │     │  Route Handlers │
└─────────────┘     └──────────────────┘     └────────┬────────┘
                                                       │
                              ┌────────────────────────┼────────────────┐
                              │                        │                │
                       ┌──────▼──────┐        ┌────────▼──────┐  ┌──────▼──────┐
                       │ Prompt      │        │ RAG Retrieval │  │ LLM Provider│
                       │ Engine      │        │ (Vector DB)   │  │ OpenAI/etc  │
                       └─────────────┘        └───────────────┘  └─────────────┘
```

---

## AI Tutor

### Purpose

Instant, conversational explanations for CFM concepts. Learners ask questions during study sessions and receive clear, exam-relevant answers.

### Planned Flow

```
1. User submits question (+ optional topicId)
2. API loads user context (certification, weak domains, recent mistakes)
3. RAG retrieves relevant content chunks from study materials
4. Prompt assembled: system + context + user question
5. LLM generates response (streamed via SSE)
6. Response saved to conversation history
7. UI renders streamed tokens
```

### System Prompt (Draft)

```
You are ExamPilot AI Tutor, an expert CFM exam preparation assistant.

Rules:
- Explain concepts clearly for working professionals
- Reference IMA standards and CFM exam domains when relevant
- Use examples from corporate finance and management accounting
- Never provide answers to live exam questions
- If unsure, say so and suggest study resources
- Keep responses concise unless the user asks for depth

Context:
- Certification: {certificationName}
- Current topic: {topicName} ({domainName})
- User readiness: {readinessScore}%
- Recent weak areas: {weakTopics}
```

### API Endpoint

```
POST /api/ai/tutor
```

See [API.md](./API.md) for request/response schema.

---

## AI Mentor

### Purpose

Generates personalized weekly study strategies based on exam timeline, readiness score, domain mastery, and study history.

### Planned Outputs

| Output | Description |
|--------|-------------|
| Weekly plan | Day-by-day focus areas with time estimates |
| Priority domains | Ranked list with rationale |
| Mock exam schedule | Recommended dates based on readiness trajectory |
| Risk assessment | Domains that could fail threshold by exam date |

### System Prompt (Draft)

```
You are ExamPilot AI Mentor, a strategic study coach for CFM candidates.

Given the user's exam date, readiness score, domain mastery, and study history,
generate a focused weekly study plan. Prioritize weak domains while maintaining
strong areas. Be specific about which modules, practice sets, and mock exams to complete.

Format your response as structured JSON matching the StudyPlan schema.
```

---

## AI Coach (Enhancement Plan)

Upgrade rule-based `AICoachV2` to hybrid approach:

| Layer | Source | Purpose |
|-------|--------|---------|
| **Rules** | `cfmService` metrics | Deterministic priority ranking |
| **LLM** | Daily batch or on-demand | Natural language explanations |
| **Personalization** | User history | Avoid repeating completed recommendations |

### Recommendation Schema (Planned)

```typescript
type AiRecommendation = {
  id: string;
  priority: "high" | "medium" | "low";
  title: string;
  description: string;
  action: string;
  href: string;
  rationale: string;       // LLM-generated
  estimatedImpact: string; // e.g. "+3–5 readiness points"
  expiresAt: string;       // Refresh daily
};
```

---

## RAG (Retrieval-Augmented Generation)

### Content Sources (Planned)

| Source | Content |
|--------|---------|
| Study modules | Lesson text, summaries |
| Question bank | Questions + explanations |
| IMA standards | Ethics code, framework docs |
| Mistake bank | Common error patterns |

### Vector Store Options

| Option | Pros |
|--------|------|
| **pgvector** (PostgreSQL extension) | Same DB as app data |
| **Pinecone** | Managed, scalable |
| **Supabase Vector** | Integrated with auth/storage |

### Retrieval Flow

```
User question
  → Embed query (text-embedding-3-small)
  → Similarity search (top-k chunks, filter by certification)
  → Inject chunks into prompt context
  → LLM generates grounded response
```

---

## LLM Provider Strategy

| Provider | Use Case |
|----------|----------|
| **OpenAI GPT-4o** | Primary tutor/mentor (quality) |
| **OpenAI GPT-4o-mini** | Coach recommendations (cost) |
| **Anthropic Claude** | Fallback / A/B testing |

**Configuration:** `AI_API_KEY` in `config/env.ts`

### Cost Controls

| Control | Implementation |
|---------|----------------|
| Rate limiting | 20 tutor messages/hour/user |
| Token cap | Max 2,000 tokens per response |
| Caching | Hash(question + topic) → cache 24h |
| Model routing | Simple questions → mini model |

---

## Safety & Compliance

### Guardrails

- **No live exam assistance** — Detect and refuse real-time exam questions  
- **Ethics domain care** — Present IMA code accurately; no interpretive legal advice  
- **PII protection** — Never include user email/name in prompts sent to LLM  
- **Content filtering** — Provider-side moderation + output validation  

### Audit Trail (Planned)

Log all AI interactions:
- User ID, timestamp, prompt hash, model, token count, latency  
- Stored in `ai_conversations` + `ai_messages` tables  

---

## Testing Strategy (Planned)

| Test Type | Scope |
|-----------|-------|
| Unit | Prompt template rendering, recommendation rules |
| Integration | API route → mock LLM → response shape |
| Evaluation | Golden Q&A set for CFM topics (accuracy scoring) |
| Red team | Exam fraud attempts, prompt injection |

---

## Implementation Checklist

- [ ] Implement `POST /api/ai/tutor` with streaming  
- [ ] Wire `aiService.askTutor()` to API route  
- [ ] Replace hardcoded AI Tutor chat history  
- [ ] Implement `POST /api/ai/mentor/plan`  
- [ ] Replace static AI Mentor insights  
- [ ] Add RAG pipeline with pgvector  
- [ ] Upgrade AI Coach to hybrid rule + LLM  
- [ ] Add rate limiting middleware  
- [ ] Add conversation persistence  
- [ ] Add `prefers-reduced-motion` for AI loading states  

---

## Related Documents

- [API.md](./API.md) — AI endpoint specifications  
- [ARCHITECTURE.md](./ARCHITECTURE.md) — Service layer pattern  
- [ROADMAP.md](./ROADMAP.md) — Phase 2 AI deliverables  
- [FEATURES.md](./FEATURES.md) — Current AI feature status  
