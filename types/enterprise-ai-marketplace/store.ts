/**
 * Enterprise AI Marketplace — persistence store interfaces.
 */

import type { PaginatedResult } from "./common";
import type {
  EamAffiliateRecord,
  EamAiScoreSnapshot,
  EamCompareEntry,
  EamContentAssignment,
  EamCopyrightReport,
  EamCoupon,
  EamEnterpriseLicense,
  EamLibraryEntry,
  EamListing,
  EamListingVersion,
  EamModerationRecord,
  EamRecentlyViewed,
  EamRevenueShareRecord,
  EamSearchDocument,
  EamSeller,
  EamWishlistEntry,
  EamWithdrawal,
} from "./models";
import type {
  AssignmentQuery,
  CopyrightQuery,
  LibraryQuery,
  LicenseQuery,
  ListingQuery,
  ModerationQuery,
  RecentlyViewedQuery,
  SellerQuery,
  WishlistQuery,
  WithdrawalQuery,
} from "./queries";

export interface IEamSellerRepository {
  save(seller: EamSeller): Promise<EamSeller>;
  findById(id: string): Promise<EamSeller | null>;
  findByUserId(userId: string): Promise<EamSeller | null>;
  findByOrganizationId(orgId: string): Promise<EamSeller | null>;
  findBySlug(slug: string): Promise<EamSeller | null>;
  list(query?: SellerQuery): Promise<PaginatedResult<EamSeller>>;
}

export interface IEamListingRepository {
  save(listing: EamListing): Promise<EamListing>;
  findById(id: string): Promise<EamListing | null>;
  findBySlug(slug: string): Promise<EamListing | null>;
  list(query?: ListingQuery): Promise<PaginatedResult<EamListing>>;
  delete(id: string): Promise<boolean>;
}

export interface IEamListingVersionRepository {
  save(version: EamListingVersion): Promise<EamListingVersion>;
  findById(id: string): Promise<EamListingVersion | null>;
  findByListingId(listingId: string): Promise<EamListingVersion[]>;
  findCurrent(listingId: string): Promise<EamListingVersion | null>;
}

export interface IEamAiScoreRepository {
  save(snapshot: EamAiScoreSnapshot): Promise<EamAiScoreSnapshot>;
  findLatest(listingId: string): Promise<EamAiScoreSnapshot | null>;
  listByListing(listingId: string): Promise<EamAiScoreSnapshot[]>;
}

export interface IEamWishlistRepository {
  save(entry: EamWishlistEntry): Promise<EamWishlistEntry>;
  findByUserAndListing(userId: string, listingId: string): Promise<EamWishlistEntry | null>;
  list(query: WishlistQuery): Promise<PaginatedResult<EamWishlistEntry>>;
  delete(id: string): Promise<boolean>;
}

export interface IEamCompareRepository {
  save(entry: EamCompareEntry): Promise<EamCompareEntry>;
  findByUserAndListing(userId: string, listingId: string): Promise<EamCompareEntry | null>;
  listByUser(userId: string): Promise<EamCompareEntry[]>;
  delete(id: string): Promise<boolean>;
  countByUser(userId: string): Promise<number>;
}

export interface IEamRecentlyViewedRepository {
  save(entry: EamRecentlyViewed): Promise<EamRecentlyViewed>;
  list(query: RecentlyViewedQuery): Promise<PaginatedResult<EamRecentlyViewed>>;
  upsert(userId: string, listingId: string): Promise<EamRecentlyViewed>;
}

export interface IEamLibraryRepository {
  save(entry: EamLibraryEntry): Promise<EamLibraryEntry>;
  findByUserAndListing(userId: string, listingId: string): Promise<EamLibraryEntry | null>;
  list(query: LibraryQuery): Promise<PaginatedResult<EamLibraryEntry>>;
}

export interface IEamLicenseRepository {
  save(license: EamEnterpriseLicense): Promise<EamEnterpriseLicense>;
  findById(id: string): Promise<EamEnterpriseLicense | null>;
  findByKey(licenseKey: string): Promise<EamEnterpriseLicense | null>;
  list(query?: LicenseQuery): Promise<PaginatedResult<EamEnterpriseLicense>>;
}

export interface IEamAssignmentRepository {
  save(assignment: EamContentAssignment): Promise<EamContentAssignment>;
  findByLicenseAndUser(licenseId: string, userId: string): Promise<EamContentAssignment | null>;
  list(query?: AssignmentQuery): Promise<PaginatedResult<EamContentAssignment>>;
}

export interface IEamModerationRepository {
  save(record: EamModerationRecord): Promise<EamModerationRecord>;
  list(query?: ModerationQuery): Promise<PaginatedResult<EamModerationRecord>>;
}

export interface IEamCopyrightRepository {
  save(report: EamCopyrightReport): Promise<EamCopyrightReport>;
  findById(id: string): Promise<EamCopyrightReport | null>;
  list(query?: CopyrightQuery): Promise<PaginatedResult<EamCopyrightReport>>;
}

export interface IEamAffiliateRepository {
  save(record: EamAffiliateRecord): Promise<EamAffiliateRecord>;
  findByReferralCode(code: string): Promise<EamAffiliateRecord | null>;
}

export interface IEamWithdrawalRepository {
  save(withdrawal: EamWithdrawal): Promise<EamWithdrawal>;
  findById(id: string): Promise<EamWithdrawal | null>;
  list(query?: WithdrawalQuery): Promise<PaginatedResult<EamWithdrawal>>;
}

export interface IEamCouponRepository {
  save(coupon: EamCoupon): Promise<EamCoupon>;
  findByCode(code: string): Promise<EamCoupon | null>;
}

export interface IEamRevenueRepository {
  save(record: EamRevenueShareRecord): Promise<EamRevenueShareRecord>;
  listBySeller(sellerId: string): Promise<EamRevenueShareRecord[]>;
}

export interface IEamSearchIndexRepository {
  save(doc: EamSearchDocument & { id: string }): Promise<EamSearchDocument & { id: string }>;
  findByListingId(listingId: string): Promise<(EamSearchDocument & { id: string }) | null>;
  listAll(): Promise<(EamSearchDocument & { id: string })[]>;
  delete(listingId: string): Promise<boolean>;
}

export interface IEamStore {
  sellers: IEamSellerRepository;
  listings: IEamListingRepository;
  listingVersions: IEamListingVersionRepository;
  aiScores: IEamAiScoreRepository;
  wishlists: IEamWishlistRepository;
  compare: IEamCompareRepository;
  recentlyViewed: IEamRecentlyViewedRepository;
  library: IEamLibraryRepository;
  licenses: IEamLicenseRepository;
  assignments: IEamAssignmentRepository;
  moderation: IEamModerationRepository;
  copyright: IEamCopyrightRepository;
  affiliates: IEamAffiliateRepository;
  withdrawals: IEamWithdrawalRepository;
  coupons: IEamCouponRepository;
  revenue: IEamRevenueRepository;
  searchIndex: IEamSearchIndexRepository;
}
