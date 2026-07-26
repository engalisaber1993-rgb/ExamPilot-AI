# ExamPilot AI — Launch Checklist

Complete this checklist before opening the platform to users.

---

## Product Readiness

- [ ] All learner pages functional (dashboard, study, practice, mock exams, flashcards, analytics, achievements, settings)
- [ ] AI Tutor and AI Mentor respond with configured LLM provider
- [ ] Authentication flows tested (register, login, verify email, password reset, OAuth)
- [ ] Empty states display correctly on all pages
- [ ] Loading and error states display correctly
- [ ] Mobile responsive layout verified
- [ ] Dark/light theme toggle works

---

## Billing & Legal

- [ ] Subscription plans configured in billing platform
- [ ] Stripe live mode keys configured
- [ ] Moyasar live mode keys configured (Saudi market)
- [ ] VAT rate configured (`VAT_RATE=0.15`)
- [ ] Company VAT number set (`COMPANY_VAT_NUMBER`)
- [ ] Saudi invoice format verified
- [ ] Refund policy documented
- [ ] Terms of Service published
- [ ] Privacy Policy published
- [ ] Cookie consent implemented (if required)

---

## Security

- [ ] `AUTH_ENFORCE=true` in production
- [ ] All default/seed passwords rotated
- [ ] OAuth apps configured with production redirect URIs
- [ ] Rate limiting active on API routes
- [ ] CSRF protection enabled on mutations
- [ ] CSP headers verified (no violations in browser console)
- [ ] File upload validation active
- [ ] Virus scanning enabled (`VIRUS_SCAN_ENABLED=true`)
- [ ] Secrets not exposed in client bundle
- [ ] Security audit completed

---

## Infrastructure

- [ ] Production database with automated backups
- [ ] Object storage with private bucket policy
- [ ] CDN configured (if applicable)
- [ ] SSL/TLS on all endpoints
- [ ] Health check monitoring configured
- [ ] Log aggregation configured
- [ ] Error tracking (Sentry) active
- [ ] Uptime monitoring configured

---

## Communication

- [ ] Support email configured
- [ ] Status page ready
- [ ] Launch announcement prepared
- [ ] User onboarding email templates ready
- [ ] Internal team briefed on launch procedures

---

## Go/No-Go Decision

| Criteria | Status |
|----------|--------|
| All P0 bugs resolved | ☐ |
| CI pipeline green | ☐ |
| Staging soak test passed (48h+) | ☐ |
| Rollback tested | ☐ |
| On-call schedule set | ☐ |

**Launch Decision:** ☐ GO / ☐ NO-GO  
**Date:** _______________  
**Approved by:** _______________
