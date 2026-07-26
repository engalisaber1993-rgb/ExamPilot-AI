# Disaster Recovery Checklist

Disaster recovery verification for ExamPilot AI.

## DR Plan

- [ ] DR plan documented via `disasterRecoveryService.getPlan()`
- [ ] RTO: 60 minutes verified
- [ ] RPO: 15 minutes verified
- [ ] Primary region: us-east-1
- [ ] Failover region: us-west-2
- [ ] DR steps reviewed and assigned

## Infrastructure Redundancy

- [ ] Multi-AZ database deployment
- [ ] Read replica in failover region
- [ ] Container images in multiple registries
- [ ] DNS failover configured
- [ ] Load balancer health checks active

## Failover Testing

- [ ] Failover test executed: `disasterRecoveryService.testFailover()`
- [ ] All DR steps completed successfully
- [ ] Failover duration within RTO
- [ ] Data loss within RPO
- [ ] Application functional in failover region

## Status Monitoring

- [ ] Primary health monitored: `disasterRecoveryService.getStatus()`
- [ ] Failover readiness verified
- [ ] Cross-region connectivity tested
- [ ] Failover automation tested

## Communication

- [ ] Incident communication plan documented
- [ ] Stakeholder notification list maintained
- [ ] Status page configured
- [ ] Customer communication templates ready

## Recovery Procedures

- [ ] Step 1: Detect failure via health checks (5 min, automated)
- [ ] Step 2: Promote read replica (10 min, automated)
- [ ] Step 3: Update DNS to failover region (15 min, manual)
- [ ] Step 4: Verify application health (10 min, automated)
- [ ] Step 5: Notify stakeholders (5 min, automated)

## Post-Incident

- [ ] Failback procedure documented
- [ ] Post-incident review template ready
- [ ] DR plan update process defined
- [ ] Quarterly DR test scheduled
