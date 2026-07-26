# ExamPilot AI — Deployment Checklist

Use this checklist for every deployment to staging or production.

---

## Pre-Deploy

- [ ] All CI checks pass (lint, typecheck, test, build, e2e)
- [ ] Environment variables configured in deployment platform
- [ ] `AUTH_SECRET` is 32+ characters, unique per environment
- [ ] `AUTH_ENFORCE=true` set in production
- [ ] `DATABASE_URL` points to production PostgreSQL
- [ ] Database backup taken before migration
- [ ] Stripe/Moyasar webhook URLs updated for target environment
- [ ] Object storage bucket created and credentials configured
- [ ] `SENTRY_DSN` configured for error tracking
- [ ] DNS and SSL certificates ready

---

## Database

- [ ] `npx prisma migrate deploy` executed successfully
- [ ] Seed data applied (staging only — never in production)
- [ ] Connection pool settings verified
- [ ] Read replica configured (if applicable)

---

## Build & Deploy

- [ ] Docker image built from `deployment/docker/Dockerfile`
- [ ] Image tagged with git SHA
- [ ] Container deployed with health check enabled
- [ ] Redis connected (if using distributed rate limiting)
- [ ] Environment secrets injected (not baked into image)
- [ ] `NEXT_PUBLIC_APP_URL` matches deployed domain

---

## Post-Deploy Verification

- [ ] `GET /api/health` returns `200` with `"status": "healthy"`
- [ ] `GET /api/production/readiness` returns acceptable score
- [ ] Login/register flow works
- [ ] Dashboard loads with real data
- [ ] Settings save persists to database
- [ ] Stripe test payment succeeds (staging)
- [ ] Webhook endpoints reachable from Stripe/Moyasar
- [ ] File upload works with configured storage provider
- [ ] No errors in application logs
- [ ] Sentry receiving events (if configured)

---

## Rollback Plan

- [ ] Previous Docker image tag documented
- [ ] Database rollback migration prepared (if schema changed)
- [ ] Rollback command tested in staging
- [ ] On-call engineer notified

---

## Sign-Off

| Role | Name | Date | Signature |
|------|------|------|-----------|
| Engineer | | | |
| DevOps | | | |
| Product | | | |
