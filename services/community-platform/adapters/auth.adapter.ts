/**
 * Community platform — auth adapter.
 */

import type { ICommunityAuthAdapter } from "@/types/community-platform";

import { success } from "../utils/community.utils";

export function createCommunityAuthAdapter(): ICommunityAuthAdapter {
  return {
    async resolveUserRef(userId) {
      return success({ userId, displayName: userId });
    },
    async hasPermission(_userId, _permission) {
      return success(true);
    },
    async getOrganizationMembership(_userId) {
      return success([]);
    },
  };
}
