/**
 * Enterprise Marketplace Platform — cross-platform integration contracts.
 * Adapters bridge existing engines without modifying them.
 */

import type { IBillingPlatformService } from "@/types/billing-platform";
import type { ICertificationManagementService } from "@/types/certification-management";
import type { LearningResource } from "@/types/content";
import type { IMarketplaceWorkflowAdapter } from "@/types/learning-workflow";

import type { ContentResourceRef } from "./common";
import type {
  AiEnrichmentRequest,
  AiEnrichmentResult,
  MarketplaceProduct,
} from "./models";
import type { MarketplaceServiceResult } from "./result";
import type { IMarketplaceEventBus } from "./events";

/** Billing adapter — purchase, license, and revenue integration. */
export interface IMarketplaceBillingAdapter {
  recordPurchase(
    userId: string,
    product: MarketplaceProduct,
    organizationId?: string
  ): Promise<MarketplaceServiceResult<{ purchaseId: string; billingPurchaseId?: string }>>;
  issueLicense(
    userId: string,
    product: MarketplaceProduct,
    organizationId?: string
  ): Promise<MarketplaceServiceResult<{ licenseId: string; billingLicenseId?: string; licenseKey: string }>>;
  getPurchaseHistory(userId: string): Promise<MarketplaceServiceResult<string[]>>;
}

/** Content engine adapter — resource linking. */
export interface IMarketplaceContentAdapter {
  resolveResource(ref: ContentResourceRef): Promise<MarketplaceServiceResult<LearningResource>>;
  validateResourceRef(ref: ContentResourceRef): Promise<MarketplaceServiceResult<void>>;
}

/** AI processing adapter — enrichment contracts only, no AI implementation. */
export interface IMarketplaceAiProcessingAdapter {
  requestEnrichment(request: AiEnrichmentRequest): Promise<MarketplaceServiceResult<AiEnrichmentResult>>;
  getQualityScore(productId: string): Promise<MarketplaceServiceResult<number>>;
}

/** Certification adapter — certification and topic linking. */
export interface IMarketplaceCertificationAdapter {
  validateCertificationIds(ids: string[]): Promise<MarketplaceServiceResult<void>>;
  getOfficialProviderIds(certificationId: string): Promise<MarketplaceServiceResult<string[]>>;
}

/** Workflow adapter re-export for marketplace consumption. */
export type { IMarketplaceWorkflowAdapter };

/** Adapter dependency bag. */
export type MarketplaceAdapterDependencies = {
  billing?: IBillingPlatformService;
  billingAdapter?: IMarketplaceBillingAdapter;
  contentAdapter?: IMarketplaceContentAdapter;
  aiProcessingAdapter?: IMarketplaceAiProcessingAdapter;
  certificationAdapter?: IMarketplaceCertificationAdapter;
  workflowAdapter?: IMarketplaceWorkflowAdapter;
  certificationService?: ICertificationManagementService;
  eventBus?: IMarketplaceEventBus;
};

/** Platform-level marketplace adapter facade. */
export interface IMarketplacePlatformAdapter {
  billing: IMarketplaceBillingAdapter;
  content: IMarketplaceContentAdapter;
  aiProcessing: IMarketplaceAiProcessingAdapter;
  certification: IMarketplaceCertificationAdapter;
  workflow: IMarketplaceWorkflowAdapter;
}
