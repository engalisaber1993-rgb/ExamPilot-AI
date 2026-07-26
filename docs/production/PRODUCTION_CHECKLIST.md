# Production Checklist

Pre-launch verification for ExamPilot AI production deployment.

## Environment Configuration

- [ ] `NODE_ENV=production` set
- [ ] `DATABASE_URL` configured with production PostgreSQL
- [ ] `AUTH_SECRET` set (minimum 32 characters, cryptographically random)
- [ ] `NEXT_PUBLIC_APP_URL` set to production domain
- [ ] `REDIS_URL` configured (if using Redis caching)
- [ ] All OAuth provider credentials configured (Google, Apple, Microsoft)
- [ ] `AI_API_KEY` configured for production AI provider
- [ ] Environment validated via `productionPlatformService.configService.validate()`

## Secrets Management

- [ ] No secrets committed to source control
- [ ] Secrets stored in secure vault (AWS Secrets Manager, Azure Key Vault, etc.)
- [ ] Secret rotation policy defined (90-day default)
- [ ] All required secrets validated via `secretsService.validateAll()`

## Health & Monitoring

- [ ] `/api/health` liveness probe responding 200
- [ ] `/api/production/readiness` readiness probe responding 200
- [ ] `/api/production/readiness-score` score >= 80
- [ ] Database connectivity verified in health check
- [ ] Platform engine health verified
- [ ] Monitoring alerts configured
- [ ] Uptime monitoring external to application

## Security

- [ ] HTTPS enforced (TLS 1.2+)
- [ ] Security headers configured (HSTS, X-Frame-Options, CSP)
- [ ] Rate limiting enabled on API routes
- [ ] Auth enforcement enabled (`AUTH_ENFORCE=true`)
- [ ] Security scan passed via `securityHardeningService.scan()`
- [ ] Security testing checklist passed

## Infrastructure

- [ ] Docker image built and tested
- [ ] Kubernetes manifests applied
- [ ] Horizontal pod autoscaling configured (2-10 replicas)
- [ ] Load balancer health checks configured
- [ ] CDN configured for static assets
- [ ] WebSocket infrastructure ready (if applicable)

## Data & Backup

- [ ] Database backup schedule configured
- [ ] Backup retention policy set (30 days default)
- [ ] Restore procedure tested
- [ ] Disaster recovery plan documented and tested
- [ ] RTO: 60 minutes, RPO: 15 minutes verified

## Feature Flags & Maintenance

- [ ] Feature flags reviewed for production
- [ ] Maintenance mode tested
- [ ] Beta features disabled in production

## Performance

- [ ] Performance benchmarks within thresholds (API p95 < 500ms)
- [ ] Load testing completed
- [ ] Caching layer configured
- [ ] Database connection pooling configured

## Sign-off

- [ ] Production readiness score >= 80%
- [ ] All critical checklist items passed
- [ ] Beta release checklist completed
- [ ] Stakeholder approval obtained
