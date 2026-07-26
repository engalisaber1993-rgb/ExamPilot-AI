/**
 * Community platform — platform integration adapter.
 */

import type { ICommunityPlatformIntegrationAdapter } from "@/types/community-platform";
import type { IPlatformIntegrationService } from "@/types/platform-integration";

import { success } from "../utils/community.utils";

export function createCommunityPlatformIntegrationAdapter(
  platformIntegrationService?: IPlatformIntegrationService
): ICommunityPlatformIntegrationAdapter {
  void platformIntegrationService;

  return {
    async publishPlatformEvent(_eventType, _payload) {
      return success(undefined as void);
    },
  };
}
