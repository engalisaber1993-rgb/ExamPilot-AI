# Security Checklist

Security hardening verification for ExamPilot AI production.

## Authentication & Authorization

- [ ] AUTH_SECRET configured (32+ characters)
- [ ] Password hashing with bcrypt (cost factor >= 10)
- [ ] Session management via NextAuth v5
- [ ] RBAC enforced on admin routes
- [ ] OAuth providers configured securely
- [ ] AUTH_ENFORCE=true in production

## Transport Security

- [ ] HTTPS enforced (TLS 1.2 minimum)
- [ ] HSTS header configured (max-age=31536000)
- [ ] Certificate auto-renewal configured
- [ ] No mixed content warnings

## Application Security

- [ ] Security headers via `securityHardeningService.getSecurityHeaders()`
- [ ] X-Frame-Options: DENY
- [ ] X-Content-Type-Options: nosniff
- [ ] Content-Security-Policy configured
- [ ] Referrer-Policy: strict-origin-when-cross-origin
- [ ] CSRF protection on state-changing operations

## API Security

- [ ] Rate limiting enabled via `rateLimitingService`
- [ ] API gateway routing configured
- [ ] Input validation with Zod on all endpoints
- [ ] Request ID tracking (X-Request-ID)
- [ ] No sensitive data in API responses

## Secrets Management

- [ ] No secrets in source code or environment files in repo
- [ ] Secrets in secure vault
- [ ] Secret rotation policy (90 days)
- [ ] Database credentials rotated
- [ ] API keys scoped to minimum permissions

## Data Protection

- [ ] Database encrypted at rest
- [ ] Database connections over SSL
- [ ] PII handling documented
- [ ] Data retention policy defined
- [ ] Backup encryption enabled

## Infrastructure Security

- [ ] Container runs as non-root user
- [ ] Network policies configured (K8s)
- [ ] Ingress rate limiting configured
- [ ] DDoS protection enabled
- [ ] WAF rules configured (if applicable)

## Security Testing

- [ ] Security checklist passed via `testing.security.runAllChecks()`
- [ ] Dependency audit clean (`npm audit`)
- [ ] No known critical CVEs
- [ ] Penetration test scheduled (pre-launch)

## Incident Response

- [ ] Security alert routing configured
- [ ] Incident response plan documented
- [ ] Security contact defined
- [ ] Breach notification procedure documented
