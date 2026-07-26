# Backup Checklist

Backup and restore verification for ExamPilot AI.

## Backup Configuration

- [ ] Backup schedule configured via `schedulerService`
- [ ] Full backup: daily at 02:00 UTC
- [ ] Incremental backup: every 6 hours
- [ ] Retention policy: 30 days (configurable)
- [ ] Backup storage location secured

## Backup Verification

- [ ] Manual backup test: `backupEngineService.createBackup("test", "full")`
- [ ] Backup completes with COMPLETED status
- [ ] Backup checksum verified
- [ ] Backup size within expected range
- [ ] Backup listing works: `backupEngineService.listBackups()`

## Restore Verification

- [ ] Restore test in staging: `restoreEngineService.restore(backupId, "staging")`
- [ ] Restore completes with COMPLETED status
- [ ] Data integrity verified post-restore
- [ ] Application functional after restore
- [ ] Restore time within RTO (60 minutes)

## Storage

- [ ] Backup files stored in separate region/account
- [ ] Backup encryption at rest
- [ ] Access controls on backup storage
- [ ] Backup storage monitoring configured

## Monitoring

- [ ] Backup job failure alerts configured
- [ ] Backup size trend monitored
- [ ] Backup duration tracked
- [ ] Expired backups auto-deleted

## Documentation

- [ ] Backup procedure documented
- [ ] Restore procedure documented
- [ ] Recovery time objectives defined (RTO: 60 min)
- [ ] Recovery point objectives defined (RPO: 15 min)
- [ ] Team trained on restore procedure
