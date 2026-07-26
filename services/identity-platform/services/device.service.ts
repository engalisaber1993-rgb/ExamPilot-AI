/**
 * Enterprise Identity Platform — device management service.
 */

import { buildDeviceFingerprint } from "@/lib/auth/request-context";
import { AuditAction, DeviceTrustLevel, SecurityEventType } from "@/lib/generated/prisma";
import type {
  DeviceQuery,
  IDeviceManagementService,
  IIdentityStore,
  IdentityResult,
  RequestContext,
} from "@/types/identity-platform";
import { identityFailure, identitySuccess } from "@/types/identity-platform";

export function createDeviceManagementService(
  store: IIdentityStore
): IDeviceManagementService {
  return {
    async registerOrUpdate(userId, context, fingerprint) {
      const resolvedFingerprint =
        fingerprint ?? buildDeviceFingerprint(context.userAgent, context.ipAddress);

      const device = await store.devices.register({
        userId,
        platform: context.platform,
        fingerprint: resolvedFingerprint,
        ipAddress: context.ipAddress,
        deviceName: context.userAgent?.slice(0, 128) ?? null,
      });

      return identitySuccess(device);
    },

    async listDevices(query: DeviceQuery) {
      const result = await store.devices.list(query);
      return identitySuccess(result);
    },

    async trustDevice(deviceId, actorId) {
      const device = await store.devices.findById(deviceId);
      if (!device) {
        return identityFailure("NOT_FOUND", "Device not found.");
      }

      await store.devices.setTrustLevel(deviceId, DeviceTrustLevel.TRUSTED);

      await store.auditLogs.record({
        actorId,
        action: AuditAction.UPDATE,
        resourceType: "device",
        resourceId: deviceId,
        metadata: { trustLevel: DeviceTrustLevel.TRUSTED },
      });

      const updated = await store.devices.findById(deviceId);
      return updated ? identitySuccess(updated) : identityFailure("NOT_FOUND", "Device not found.");
    },

    async revokeDevice(deviceId, actorId) {
      const device = await store.devices.findById(deviceId);
      if (!device) {
        return identityFailure("NOT_FOUND", "Device not found.");
      }

      await store.devices.revoke(deviceId);

      await store.securityEvents.record({
        userId: device.userId,
        type: SecurityEventType.DEVICE_REVOKED,
        severity: "MEDIUM",
        title: "Device revoked",
        description: `Device ${deviceId} was revoked by user.`,
        deviceId,
      });

      await store.auditLogs.record({
        actorId,
        action: AuditAction.DELETE,
        resourceType: "device",
        resourceId: deviceId,
      });

      return identitySuccess(undefined);
    },
  };
}
