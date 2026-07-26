/**
 * Enterprise Marketplace Platform — Prisma-backed store.
 */

import { PlatformModule } from "@/lib/generated/prisma";
import type {
  CreatorProfile,
  DownloadRecord,
  FeaturedPlacement,
  IMarketplaceStore,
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
} from "@/types/marketplace-platform";
import { paginate } from "@/services/marketplace-platform/utils/marketplace.utils";

import { createPrismaEntityCollection, findEntityByLookupKey, findEntityBySlug } from "../base/entity-collection";

type SearchDocumentEntity = SearchDocument & { id: string };

const creators = createPrismaEntityCollection<CreatorProfile>(
  PlatformModule.MARKETPLACE,
  "creator",
  (creator) => ({
    ownerId: creator.userId,
    slug: creator.slug,
    status: creator.isActive ? "active" : "inactive",
  })
);
const publishers = createPrismaEntityCollection<PublisherProfile>(
  PlatformModule.MARKETPLACE,
  "publisher",
  (publisher) => ({
    ownerId: publisher.organizationId,
    slug: publisher.slug,
  })
);
const stores = createPrismaEntityCollection<OrganizationStore>(
  PlatformModule.MARKETPLACE,
  "store",
  (store) => ({
    parentId: store.publisherId,
    slug: store.slug,
  })
);
const products = createPrismaEntityCollection<MarketplaceProduct>(
  PlatformModule.MARKETPLACE,
  "product",
  (product) => ({
    ownerId: product.sellerId,
    ...(product.storeId ? { parentId: product.storeId } : {}),
    slug: product.slug,
    status: product.status,
  })
);
const productVersions = createPrismaEntityCollection<ProductVersion>(
  PlatformModule.MARKETPLACE,
  "product_version",
  (version) => ({ parentId: version.productId })
);
const categories = createPrismaEntityCollection<MarketplaceCategory>(
  PlatformModule.MARKETPLACE,
  "category",
  (category) => ({
    parentId: category.parentId ?? undefined,
    slug: category.slug,
    status: category.isActive ? "active" : "inactive",
  })
);
const tags = createPrismaEntityCollection<MarketplaceTag>(
  PlatformModule.MARKETPLACE,
  "tag",
  (tag) => ({ slug: tag.slug })
);
const reviews = createPrismaEntityCollection<ProductReview>(
  PlatformModule.MARKETPLACE,
  "review",
  (review) => ({
    parentId: review.productId,
    ownerId: review.userId,
    status: review.status,
  })
);
const wishlists = createPrismaEntityCollection<WishlistEntry>(
  PlatformModule.MARKETPLACE,
  "wishlist",
  (entry) => ({
    ownerId: entry.userId,
    parentId: entry.productId,
  })
);
const bookmarks = createPrismaEntityCollection<MarketplaceBookmark>(
  PlatformModule.MARKETPLACE,
  "bookmark",
  (bookmark) => ({
    ownerId: bookmark.userId,
    parentId: bookmark.productId,
  })
);
const downloads = createPrismaEntityCollection<DownloadRecord>(
  PlatformModule.MARKETPLACE,
  "download",
  (record) => ({
    ownerId: record.userId,
    parentId: record.productId,
  })
);
const purchases = createPrismaEntityCollection<MarketplacePurchase>(
  PlatformModule.MARKETPLACE,
  "purchase",
  (purchase) => ({
    ownerId: purchase.userId,
    parentId: purchase.productId,
  })
);
const licenses = createPrismaEntityCollection<MarketplaceLicense>(
  PlatformModule.MARKETPLACE,
  "license",
  (license) => ({
    ownerId: license.userId,
    parentId: license.productId,
    lookupKey: license.licenseKey,
    status: license.isActive ? "active" : "inactive",
  })
);
const revenue = createPrismaEntityCollection<RevenueShareRecord>(
  PlatformModule.MARKETPLACE,
  "revenue_share",
  (record) => ({
    ownerId: record.sellerId,
    parentId: record.productId,
  })
);
const moderation = createPrismaEntityCollection<ModerationQueueItem>(
  PlatformModule.MARKETPLACE,
  "moderation",
  (item) => ({ status: item.status })
);
const verification = createPrismaEntityCollection<VerificationRequest>(
  PlatformModule.MARKETPLACE,
  "verification",
  (request) => ({ status: request.status })
);
const searchIndex = createPrismaEntityCollection<SearchDocumentEntity>(
  PlatformModule.MARKETPLACE,
  "search_document",
  (doc) => ({
    lookupKey: doc.productId,
  })
);
const featured = createPrismaEntityCollection<FeaturedPlacement>(
  PlatformModule.MARKETPLACE,
  "featured",
  (placement) => ({
    status: placement.isActive ? "active" : "inactive",
  })
);

export const prismaMarketplaceStore: IMarketplaceStore = {
  creators: {
    save: (profile) => creators.save(profile),
    findById: (id) => creators.findById(id),
    findByUserId: async (userId) => creators.findOne((creator) => creator.userId === userId),
    findBySlug: async (slug) =>
      findEntityBySlug<CreatorProfile>(PlatformModule.MARKETPLACE, "creator", slug),
    list: async (query) => {
      let items = await creators.listAll();
      if (query?.sellerType) items = items.filter((creator) => creator.sellerType === query.sellerType);
      if (query?.verificationStatus) items = items.filter((creator) => creator.verificationStatus === query.verificationStatus);
      if (query?.userId) items = items.filter((creator) => creator.userId === query.userId);
      if (query?.isActive !== undefined) items = items.filter((creator) => creator.isActive === query.isActive);
      if (query?.search) {
        const search = query.search.toLowerCase();
        items = items.filter((creator) => creator.displayName.toLowerCase().includes(search));
      }
      return paginate(items, query);
    },
  },

  publishers: {
    save: (profile) => publishers.save(profile),
    findById: (id) => publishers.findById(id),
    findByOrganizationId: async (orgId) =>
      publishers.findOne((publisher) => publisher.organizationId === orgId),
    findBySlug: async (slug) =>
      findEntityBySlug<PublisherProfile>(PlatformModule.MARKETPLACE, "publisher", slug),
    list: async (query) => {
      let items = await publishers.listAll();
      if (query?.sellerType) items = items.filter((publisher) => publisher.sellerType === query.sellerType);
      if (query?.organizationId) items = items.filter((publisher) => publisher.organizationId === query.organizationId);
      if (query?.isOfficial !== undefined) items = items.filter((publisher) => publisher.isOfficial === query.isOfficial);
      if (query?.search) {
        const search = query.search.toLowerCase();
        items = items.filter((publisher) => publisher.name.toLowerCase().includes(search));
      }
      return paginate(items, query);
    },
  },

  stores: {
    save: (store) => stores.save(store),
    findById: (id) => stores.findById(id),
    findBySlug: async (slug) =>
      findEntityBySlug<OrganizationStore>(PlatformModule.MARKETPLACE, "store", slug),
    list: async (query) => {
      let items = await stores.listAll();
      if (query?.publisherId) items = items.filter((store) => store.publisherId === query.publisherId);
      if (query?.isPublic !== undefined) items = items.filter((store) => store.isPublic === query.isPublic);
      if (query?.isVerified !== undefined) items = items.filter((store) => store.isVerified === query.isVerified);
      return paginate(items, query);
    },
  },

  products: {
    save: (product) => products.save(product),
    findById: (id) => products.findById(id),
    findBySlug: async (slug) =>
      findEntityBySlug<MarketplaceProduct>(PlatformModule.MARKETPLACE, "product", slug),
    list: async (query) => {
      let items = await products.listAll();
      if (query?.sellerId) items = items.filter((product) => product.sellerId === query.sellerId);
      if (query?.storeId) items = items.filter((product) => product.storeId === query.storeId);
      if (query?.productType) items = items.filter((product) => product.productType === query.productType);
      if (query?.status) items = items.filter((product) => product.status === query.status);
      if (query?.visibility) items = items.filter((product) => product.visibility === query.visibility);
      if (query?.categoryId) items = items.filter((product) => product.categoryIds.includes(query.categoryId!));
      if (query?.tagId) items = items.filter((product) => product.tagIds.includes(query.tagId!));
      if (query?.isFeatured !== undefined) items = items.filter((product) => product.isFeatured === query.isFeatured);
      if (query?.isOfficial !== undefined) items = items.filter((product) => product.isOfficial === query.isOfficial);
      if (query?.minRating !== undefined) items = items.filter((product) => product.averageRating >= query.minRating!);
      if (query?.search) {
        const search = query.search.toLowerCase();
        items = items.filter(
          (product) =>
            product.title.toLowerCase().includes(search) ||
            (product.description?.toLowerCase().includes(search) ?? false)
        );
      }
      return paginate(items, query);
    },
    delete: (id) => products.delete(id),
  },

  productVersions: {
    save: (version) => productVersions.save(version),
    findById: (id) => productVersions.findById(id),
    findByProductId: async (productId) =>
      productVersions.filter((version) => version.productId === productId),
    findCurrent: async (productId) =>
      productVersions.findOne((version) => version.productId === productId && version.isCurrent),
  },

  categories: {
    save: (category) => categories.save(category),
    findById: (id) => categories.findById(id),
    findBySlug: async (slug) =>
      findEntityBySlug<MarketplaceCategory>(PlatformModule.MARKETPLACE, "category", slug),
    list: async (query) => {
      let items = await categories.listAll();
      if (query?.parentId !== undefined) {
        items = items.filter((category) => category.parentId === query.parentId);
      }
      if (query?.isActive !== undefined) items = items.filter((category) => category.isActive === query.isActive);
      return paginate(items, query);
    },
  },

  tags: {
    save: (tag) => tags.save(tag),
    findById: (id) => tags.findById(id),
    findBySlug: async (slug) =>
      findEntityBySlug<MarketplaceTag>(PlatformModule.MARKETPLACE, "tag", slug),
    list: async (query) => {
      let items = await tags.listAll();
      if (query?.minUsage !== undefined) items = items.filter((tag) => tag.usageCount >= query.minUsage!);
      if (query?.search) {
        const search = query.search.toLowerCase();
        items = items.filter((tag) => tag.name.toLowerCase().includes(search));
      }
      return paginate(items, query);
    },
  },

  reviews: {
    save: (review) => reviews.save(review),
    findById: (id) => reviews.findById(id),
    findByProductAndUser: async (productId, userId) =>
      reviews.findOne((review) => review.productId === productId && review.userId === userId),
    list: async (query) => {
      let items = await reviews.listAll();
      if (query?.productId) items = items.filter((review) => review.productId === query.productId);
      if (query?.userId) items = items.filter((review) => review.userId === query.userId);
      if (query?.status) items = items.filter((review) => review.status === query.status);
      return paginate(items, query);
    },
  },

  wishlists: {
    save: (entry) => wishlists.save(entry),
    findById: (id) => wishlists.findById(id),
    findByUserAndProduct: async (userId, productId) =>
      wishlists.findOne((entry) => entry.userId === userId && entry.productId === productId),
    list: async (query) => {
      const items = await wishlists.filter((entry) => entry.userId === query.userId);
      return paginate(items, query);
    },
    delete: (id) => wishlists.delete(id),
  },

  bookmarks: {
    save: (bookmark) => bookmarks.save(bookmark),
    findById: (id) => bookmarks.findById(id),
    findByUserAndProduct: async (userId, productId) =>
      bookmarks.findOne((bookmark) => bookmark.userId === userId && bookmark.productId === productId),
    list: async (query) => {
      let items = await bookmarks.filter((bookmark) => bookmark.userId === query.userId);
      if (query.productId) items = items.filter((bookmark) => bookmark.productId === query.productId);
      return paginate(items, query);
    },
    delete: (id) => bookmarks.delete(id),
  },

  downloads: {
    save: (record) => downloads.save(record),
    list: async (query) => {
      let items = await downloads.listAll();
      if (query?.userId) items = items.filter((record) => record.userId === query.userId);
      if (query?.productId) items = items.filter((record) => record.productId === query.productId);
      return paginate(items, query);
    },
  },

  purchases: {
    save: (purchase) => purchases.save(purchase),
    findById: (id) => purchases.findById(id),
    findByUserAndProduct: async (userId, productId) =>
      purchases.findOne((purchase) => purchase.userId === userId && purchase.productId === productId),
    list: async (query) => {
      let items = await purchases.listAll();
      if (query?.userId) items = items.filter((purchase) => purchase.userId === query.userId);
      if (query?.productId) items = items.filter((purchase) => purchase.productId === query.productId);
      if (query?.organizationId) items = items.filter((purchase) => purchase.organizationId === query.organizationId);
      return paginate(items, query);
    },
  },

  licenses: {
    save: (license) => licenses.save(license),
    findById: (id) => licenses.findById(id),
    findByKey: async (key) =>
      findEntityByLookupKey<MarketplaceLicense>(PlatformModule.MARKETPLACE, "license", key),
    list: async (query) => {
      let items = await licenses.listAll();
      if (query?.userId) items = items.filter((license) => license.userId === query.userId);
      if (query?.productId) items = items.filter((license) => license.productId === query.productId);
      if (query?.isActive !== undefined) items = items.filter((license) => license.isActive === query.isActive);
      return paginate(items, query);
    },
  },

  revenue: {
    save: (record) => revenue.save(record),
    findById: (id) => revenue.findById(id),
    list: async (query) => {
      let items = await revenue.listAll();
      if (query?.sellerId) items = items.filter((record) => record.sellerId === query.sellerId);
      if (query?.productId) items = items.filter((record) => record.productId === query.productId);
      return paginate(items, query);
    },
  },

  moderation: {
    save: (item) => moderation.save(item),
    findById: (id) => moderation.findById(id),
    list: async (query) => {
      let items = await moderation.listAll();
      if (query?.status) items = items.filter((item) => item.status === query.status);
      if (query?.entityType) items = items.filter((item) => item.entityType === query.entityType);
      if (query?.assignedTo) items = items.filter((item) => item.assignedTo === query.assignedTo);
      return paginate(items, query);
    },
  },

  verification: {
    save: (request) => verification.save(request),
    findById: (id) => verification.findById(id),
    list: async (query) => {
      let items = await verification.listAll();
      if (query?.status) items = items.filter((request) => request.status === query.status);
      if (query?.entityType) items = items.filter((request) => request.entityType === query.entityType);
      return paginate(items, query);
    },
  },

  searchIndex: {
    save: async (doc) => {
      const record: SearchDocumentEntity = { ...doc, id: doc.productId };
      await searchIndex.save(record);
      return doc;
    },
    findByProductId: async (productId) => {
      const item = await findEntityByLookupKey<SearchDocumentEntity>(
        PlatformModule.MARKETPLACE,
        "search_document",
        productId
      );
      if (!item) return null;
      const { id: _id, ...document } = item;
      return document;
    },
    listAll: async () => {
      const items = await searchIndex.listAll();
      return items.map(({ id: _id, ...document }) => document);
    },
    delete: async (productId) => {
      const doc = await findEntityByLookupKey<SearchDocumentEntity>(
        PlatformModule.MARKETPLACE,
        "search_document",
        productId
      );
      return doc ? searchIndex.delete(doc.id) : false;
    },
  },

  featured: {
    save: (placement) => featured.save(placement),
    findById: (id) => featured.findById(id),
    listActive: async (placementKey) => {
      const now = Date.now();
      return (await featured.listAll())
        .filter((placement) => {
          if (!placement.isActive) return false;
          if (placementKey && placement.placementKey !== placementKey) return false;
          if (placement.startsAt && new Date(placement.startsAt).getTime() > now) return false;
          if (placement.endsAt && new Date(placement.endsAt).getTime() < now) return false;
          return true;
        })
        .sort((a, b) => a.sortOrder - b.sortOrder);
    },
  },
};
