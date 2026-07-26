# ExamPilot AI — Post-Launch Monitoring Checklist

Use this checklist during the first 72 hours after launch and ongoing.

---

## First Hour

- [ ] Health endpoint returning 200
- [ ] Error rate < 1% (Sentry dashboard)
- [ ] Response time p95 < 2s
- [ ] No database connection errors
- [ ] Registration flow working for real users
- [ ] Payment webhook events processing

---

## First 24 Hours

- [ ] Daily active users tracking
- [ ] Database CPU/memory within limits
- [ ] Storage usage trending normally
- [ ] No memory leaks in container metrics
- [ ] Email delivery working (verification, password reset)
- [ ] AI API usage within budget
- [ ] Rate limit false positives reviewed

---

## First 72 Hours

- [ ] User feedback channel monitored
- [ ] Support ticket volume reviewed
- [ ] Conversion funnel analyzed (register → subscribe)
- [ ] Failed payment rate reviewed
- [ ] Slow query log reviewed
- [ ] Backup verification completed

---

## Ongoing Monitoring (Weekly)

### Application Metrics
- [ ] `/api/production/metrics` reviewed
- [ ] Error budget consumption tracked
- [ ] API latency trends reviewed
- [ ] Background job queue depth checked

### Infrastructure
- [ ] Database disk usage < 80%
- [ ] Storage bucket usage reviewed
- [ ] SSL certificate expiry > 30 days
- [ ] Dependency security audit (`npm audit`)

### Business
- [ ] MRR / subscription churn reviewed
- [ ] Feature usage analytics reviewed
- [ ] User retention cohorts analyzed

---

## Alert Thresholds

| Metric | Warning | Critical |
|--------|---------|----------|
| Error rate | > 2% | > 5% |
| API p95 latency | > 3s | > 10s |
| Health check failures | 1 in 5 min | 3 consecutive |
| Database connections | > 80% pool | > 95% pool |
| Disk usage | > 75% | > 90% |
| Payment failure rate | > 10% | > 25% |

---

## Incident Response

1. Check `/api/health` and `/api/production/diagnostics`
2. Review structured logs for error patterns
3. Check Sentry for new error groups
4. Verify database and storage connectivity
5. Check external service status (Stripe, Moyasar, AI providers)
6. Execute rollback if P0 and unresolvable within 15 minutes
7. Post incident report within 24 hours

---

## Contacts

| Role | Contact |
|------|---------|
| On-call Engineer | _______________ |
| DevOps Lead | _______________ |
| Product Owner | _______________ |
| Stripe Support | https://support.stripe.com |
| Moyasar Support | https://moyasar.com/support |
