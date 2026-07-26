# ExamPilot AI — Release Candidate 2 Report

**Version:** 0.2.0-rc2  
**Date:** July 26, 2026

---

## What's New in RC2

### Production Infrastructure
- Multi-provider file storage (`lib/storage/`)
- Stripe and Moyasar payment adapters with webhook handlers
- Zod-validated environment schema (`lib/env/schema.ts`)
- Structured JSON logging (`lib/observability/logger.ts`)
- Security middleware: rate limiting, CSRF, CSP headers

### User Experience
- Settings page fully functional with server actions
- Profile, study goals, notifications persist to PostgreSQL
- Export data and reset progress actions
- Async state components (loading, error, empty, success)

### Data
- Session-aware dashboard repository (authenticated user first)
- Production mode rejects mock fallback
- Upload service defaults to Prisma store + configurable blob storage

### DevOps
- `next.config.ts` with `output: 'standalone'` for Docker
- CI/CD: lint, typecheck, unit tests, E2E smoke, Docker build
- Vitest + Playwright test suites

---

## Breaking Changes

| Change | Action Required |
|--------|----------------|
| Mock fallback disabled in production | Ensure DATABASE_URL is set and DB is seeded |
| Upload storage defaults changed | Set `STORAGE_PROVIDER` env var |
| Settings page is now server-rendered | No client-side action needed |

---

## Test Coverage

| Suite | Tests | Target |
|-------|-------|--------|
| Unit (Vitest) | 15+ | 80%+ |
| E2E (Playwright) | 9 smoke tests | Critical paths |
| Integration | Health, billing webhooks | API contracts |

---

## Files Added/Modified

### New
- `lib/env/schema.ts`, `lib/storage/*`, `lib/observability/*`, `lib/security/*`
- `services/billing-platform/adapters/payment/stripe.adapter.ts`
- `services/billing-platform/adapters/payment/moyasar.adapter.ts`
- `app/api/billing/webhooks/stripe/route.ts`
- `app/api/billing/webhooks/moyasar/route.ts`
- `features/settings/actions/settings.actions.ts`
- `features/settings/components/settings-page-client.tsx`
- `components/ui/async-state.tsx`
- `tests/unit/*`, `tests/e2e/smoke.spec.ts`
- `vitest.config.ts`, `playwright.config.ts`, `instrumentation.ts`

### Modified
- `next.config.ts` — standalone, security headers
- `proxy.ts` — rate limiting + security headers
- `services/upload-center/upload.service.ts` — production storage defaults
- `services/certifications/cfm/cfm-hydrate.server.ts` — no mock in prod
- `lib/repositories/dashboard/dashboard.repository.ts` — session-aware
- `.env.example`, `.github/workflows/ci-cd.yml`, `package.json`

---

## Upgrade Path from RC1

1. Pull latest code
2. Copy new env vars from `.env.example`
3. `npm install`
4. `npx prisma db push` or `npm run db:migrate`
5. `npm run db:seed` (staging only)
6. `npm run build && npm run test`

---

## Release Approval

RC2 is cleared for staging deployment. Production launch requires completion of the Deployment Checklist.
