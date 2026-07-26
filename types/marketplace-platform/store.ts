/**
 * Enterprise Marketplace Platform — persistence store interfaces.
 */

import type { PaginatedResult } from "./common";
import type {
  CreatorProfile,
  DownloadRecord,
  FeaturedPlacement,
  MarketplaceBookmark,
  MarketplaceCategory,
  MarketplaceLicense,
  MarketplaceProduct,
  MarketplacePurchase,
  MarketplaceTag,
  ModerationQueueItem,
  OrganizationStore,
  ProductReview,
  ProductVersion,
  PublisherProfile,
  RevenueShareRecord,
  SearchDocument,
  VerificationRequest,
  WishlistEntry,
} from "./models";
import type {
  BookmarkQuery,
  CategoryQuery,
  CreatorQuery,
  DownloadQuery,
  LicenseQuery,
  ModerationQuery,
  ProductQuery,
  PublisherQuery,
  PurchaseQuery,
  ReviewQuery,
  RevenueQuery,
  StoreQuery,
  TagQuery,
  VerificationQuery,
  WishlistQuery,
} from "./queries";

export interface ICreatorRepository {
  save(profile: CreatorProfile): Promise<CreatorProfile>;
  findById(id: string): Promise<CreatorProfile | null>;
  findByUserId(userId: string): Promise<CreatorProfile | null>;
  findBySlug(slug: string): Promise<CreatorProfile | null>;
  list(query?: CreatorQuery): Promise<PaginatedResult<CreatorProfile>>;
}

export interface IPublisherRepository {
  save(profile: PublisherProfile): Promise<PublisherProfile>;
  findById(id: string): Promise<PublisherProfile | null>;
  findByOrganizationId(orgId: string): Promise<PublisherProfile | null>;
  findBySlug(slug: string): Promise<PublisherProfile | null>;
  list(query?: PublisherQuery): Promise<PaginatedResult<PublisherProfile>>;
}

export interface IStoreRepository {
  save(store: OrganizationStore): Promise<OrganizationStore>;
  findById(id: string): Promise<OrganizationStore | null>;
  findBySlug(slug: string): Promise<OrganizationStore | null>;
  list(query?: StoreQuery): Promise<PaginatedResult<OrganizationStore>>;
}

export interface IProductRepository {
  save(product: MarketplaceProduct): Promise<MarketplaceProduct>;
  findById(id: string): Promise<MarketplaceProduct | null>;
  findBySlug(slug: string): Promise<MarketplaceProduct | null>;
  list(query?: ProductQuery): Promise<PaginatedResult<MarketplaceProduct>>;
  delete(id: string): Promise<boolean>;
}

export interface IProductVersionRepository {
  save(version: ProductVersion): Promise<ProductVersion>;
  findById(id: string): Promise<ProductVersion | null>;
  findByProductId(productId: string): Promise<ProductVersion[]>;
  findCurrent(productId: string): Promise<ProductVersion | null>;
}

export interface ICategoryRepository {
  save(category: MarketplaceCategory): Promise<MarketplaceCategory>;
  findById(id: string): Promise<MarketplaceCategory | null>;
  findBySlug(slug: string): Promise<MarketplaceCategory | null>;
  list(query?: CategoryQuery): Promise<PaginatedResult<MarketplaceCategory>>;
}

export interface ITagRepository {
  save(tag: MarketplaceTag): Promise<MarketplaceTag>;
  findById(id: string): Promise<MarketplaceTag | null>;
  findBySlug(slug: string): Promise<MarketplaceTag | null>;
  list(query?: TagQuery): Promise<PaginatedResult<MarketplaceTag>>;
}

export interface IReviewRepository {
  save(review: ProductReview): Promise<ProductReview>;
  findById(id: string): Promise<ProductReview | null>;
  list(query?: ReviewQuery): Promise<PaginatedResult<ProductReview>>;
  findByProductAndUser(productId: string, userId: string): Promise<ProductReview | null>;
}

export interface IWishlistRepository {
  save(entry: WishlistEntry): Promise<WishlistEntry>;
  findById(id: string): Promise<WishlistEntry | null>;
  findByUserAndProduct(userId: string, productId: string): Promise<WishlistEntry | null>;
  list(query: WishlistQuery): Promise<PaginatedResult<WishlistEntry>>;
  delete(id: string): Promise<boolean>;
}

export interface IBookmarkRepository {
  save(bookmark: MarketplaceBookmark): Promise<MarketplaceBookmark>;
  findById(id: string): Promise<MarketplaceBookmark | null>;
  findByUserAndProduct(userId: string, productId: string): Promise<MarketplaceBookmark | null>;
  list(query: BookmarkQuery): Promise<PaginatedResult<MarketplaceBookmark>>;
  delete(id: string): Promise<boolean>;
}

export interface IDownloadRepository {
  save(record: DownloadRecord): Promise<DownloadRecord>;
  list(query?: DownloadQuery): Promise<PaginatedResult<DownloadRecord>>;
}

export interface IPurchaseRepository {
  save(purchase: MarketplacePurchase): Promise<MarketplacePurchase>;
  findById(id: string): Promise<MarketplacePurchase | null>;
  findByUserAndProduct(userId: string, productId: string): Promise<MarketplacePurchase | null>;
  list(query?: PurchaseQuery): Promise<PaginatedResult<MarketplacePurchase>>;
}

export interface ILicenseRepository {
  save(license: MarketplaceLicense): Promise<MarketplaceLicense>;
  findById(id: string): Promise<MarketplaceLicense | null>;
  findByKey(licenseKey: string): Promise<MarketplaceLicense | null>;
  list(query?: LicenseQuery): Promise<PaginatedResult<MarketplaceLicense>>;
}

export interface IRevenueRepository {
  save(record: RevenueShareRecord): Promise<RevenueShareRecord>;
  findById(id: string): Promise<RevenueShareRecord | null>;
  list(query?: RevenueQuery): Promise<PaginatedResult<RevenueShareRecord>>;
}

export interface IModerationRepository {
  save(item: ModerationQueueItem): Promise<ModerationQueueItem>;
  findById(id: string): Promise<ModerationQueueItem | null>;
  list(query?: ModerationQuery): Promise<PaginatedResult<ModerationQueueItem>>;
}

export interface IVerificationRepository {
  save(request: VerificationRequest): Promise<VerificationRequest>;
  findById(id: string): Promise<VerificationRequest | null>;
  list(query?: VerificationQuery): Promise<PaginatedResult<VerificationRequest>>;
}

export interface ISearchIndexRepository {
  save(doc: SearchDocument): Promise<SearchDocument>;
  findByProductId(productId: string): Promise<SearchDocument | null>;
  listAll(): Promise<SearchDocument[]>;
  delete(productId: string): Promise<boolean>;
}

export interface IFeaturedRepository {
  save(placement: FeaturedPlacement): Promise<FeaturedPlacement>;
  findById(id: string): Promise<FeaturedPlacement | null>;
  listActive(placementKey?: string): Promise<FeaturedPlacement[]>;
}

/** Unified marketplace store. */
export interface IMarketplaceStore {
  creators: ICreatorRepository;
  publishers: IPublisherRepository;
  stores: IStoreRepository;
  products: IProductRepository;
  productVersions: IProductVersionRepository;
  categories: ICategoryRepository;
  tags: ITagRepository;
  reviews: IReviewRepository;
  wishlists: IWishlistRepository;
  bookmarks: IBookmarkRepository;
  downloads: IDownloadRepository;
  purchases: IPurchaseRepository;
  licenses: ILicenseRepository;
  revenue: IRevenueRepository;
  moderation: IModerationRepository;
  verification: IVerificationRepository;
  searchIndex: ISearchIndexRepository;
  featured: IFeaturedRepository;
}
