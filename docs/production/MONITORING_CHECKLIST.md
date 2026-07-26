# Monitoring Checklist

Monitoring setup for ExamPilot AI production operations.

## Health Monitoring

- [ ] Liveness probe: `GET /api/health` (interval: 30s)
- [ ] Readiness probe: `GET /api/production/readiness` (interval: 5s)
- [ ] Startup probe configured for cold starts
- [ ] Production readiness score: `GET /api/production/readiness-score`

## Metrics Collection

- [ ] Application metrics via `GET /api/production/metrics`
- [ ] Custom metrics recorded via `metricsService.record()`
- [ ] Performance snapshots via `performanceMonitorService`
- [ ] Queue monitoring via `queueMonitoringService.listSnapshots()`
- [ ] Worker heartbeats via `workerManagerService.heartbeat()`

## Logging

- [ ] Structured logging via `loggingService.log()`
- [ ] Log levels configured per environment
- [ ] Trace IDs on all requests
- [ ] Log aggregation configured (CloudWatch, Datadog, etc.)
- [ ] Log retention policy defined

## Error Tracking

- [ ] Error capture via `errorTrackingService.capture()`
- [ ] Unresolved error count monitored
- [ ] Error fingerprinting for deduplication
- [ ] Alert on error rate spike

## Audit Monitoring

- [ ] Audit logging via `auditMonitoringService.log()`
- [ ] All admin actions audited
- [ ] Authentication events logged
- [ ] Audit log export capability tested

## Alerting Rules

- [ ] Health check failure → P1 alert
- [ ] Error rate > 1% → P2 alert
- [ ] Queue backlog > 100 → P2 alert
- [ ] Database latency > 500ms → P2 alert
- [ ] Disk usage > 80% → P3 alert
- [ ] Memory usage > 85% → P2 alert

## Dashboards

- [ ] System overview dashboard
- [ ] API latency dashboard
- [ ] Queue depth dashboard
- [ ] Error rate dashboard
- [ ] User activity dashboard

## Diagnostics

- [ ] Scheduled diagnostics via `diagnosticsService.runDiagnostics()`
- [ ] Diagnostic history retained
- [ ] Automated diagnostic on deployment
