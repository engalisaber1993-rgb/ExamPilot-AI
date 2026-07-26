/**
 * Community platform — upload center adapter.
 */

import type { ICommunityUploadCenterAdapter } from "@/types/community-platform";
import type { IUploadService } from "@/types/upload-center";

import { success, validationFailed } from "../utils/community.utils";

export function createCommunityUploadCenterAdapter(
  uploadService?: IUploadService
): ICommunityUploadCenterAdapter {
  void uploadService;

  return {
    async resolveUploadResource(resourceId) {
      return success({ resourceId, resourceType: "upload_resource" });
    },
    async validateSharePermission(_userId, resourceId) {
      if (!resourceId) return validationFailed("Resource ID required");
      return success(undefined as void);
    },
  };
}
