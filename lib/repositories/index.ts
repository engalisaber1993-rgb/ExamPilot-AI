/**
 * Repository layer barrel export.
 */

export { createPrismaEntityCollection, findEntityByLookupKey, findEntityBySlug } from "./base/entity-collection";
export type { EntityIndexFields, PrismaEntityCollection } from "./base/entity-collection";
export { paginateSlice, parsePayload, cloneEntity, isUuid } from "./base/utils";

export { prismaQuestionStore } from "./question-engine/prisma-question.repository";
export { prismaSessionStore, prismaUserInteractionStore } from "./question-engine/prisma-session.repository";

export { prismaWorkflowStore } from "./learning-workflow/prisma-workflow.repository";
export { prismaActivityLogStore } from "./learning-workflow/prisma-activity-log.repository";

export { prismaTutorStore } from "./ai-tutor/prisma-tutor.repository";
export { prismaConversationRepository } from "./ai-engine/prisma-conversation.repository";
export { inMemoryConversationRepository } from "./ai-engine/in-memory-conversation.repository";
export { prismaOnboardingStore } from "./student-onboarding/prisma-onboarding.repository";
export { prismaAiProcessingStore } from "./ai-processing-engine/prisma-ai-processing.repository";
export { prismaUploadStore } from "./upload-center/prisma-upload.repository";
export { prismaUploadStorage } from "./upload-center/prisma-upload.storage";
export { prismaUploadJobQueue } from "./upload-center/prisma-upload.queue";
export { prismaAiProcessingJobQueue } from "./ai-processing-engine/prisma-ai-processing.queue";

export { prismaBillingStore } from "./billing-platform/prisma-billing.repository";
export { prismaCommunityStore } from "./community-platform/prisma-community.repository";
export { prismaMarketplaceStore } from "./marketplace-platform/prisma-marketplace.repository";
export { prismaEnterpriseAiMarketplaceStore } from "./enterprise-ai-marketplace/prisma-enterprise-ai-marketplace.repository";
export { prismaAdminStore } from "./admin-platform/prisma-admin.repository";
export { prismaProductionStore } from "./production-platform/prisma-production.repository";
export { prismaCertificationManagementStore } from "./certification-management/prisma-certification-management.repository";
export { prismaIdentityStore } from "./identity-platform/prisma-identity.repository";

export { dashboardRepository } from "./dashboard/dashboard.repository";
