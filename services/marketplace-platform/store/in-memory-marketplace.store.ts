/**
 * Enterprise Marketplace Platform — in-memory store.
 */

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

import { paginate } from "../utils/marketplace.utils";

function createRepo<T extends { id: string }>() {
  const map = new Map<string, T>();
  return {
    map,
    save(entity: T): Promise<T> {
      map.set(entity.id, { ...entity });
      return Promise.resolve({ ...entity });
    },
    findById(id: string): Promise<T | null> {
      const item = map.get(id);
      return Promise.resolve(item ? { ...item } : null);
    },
    listAll(): T[] {
      return Array.from(map.values());
    },
    delete(id: string): Promise<boolean> {
      return Promise.resolve(map.delete(id));
    },
  };
}

export function createInMemoryMarketplaceStore(): IMarketplaceStore {
  const creators = createRepo<CreatorProfile>();
  const publishers = createRepo<PublisherProfile>();
  const stores = createRepo<OrganizationStore>();
  const products = createRepo<MarketplaceProduct>();
  const productVersions = createRepo<ProductVersion>();
  const categories = createRepo<MarketplaceCategory>();
  const tags = createRepo<MarketplaceTag>();
  const reviews = createRepo<ProductReview>();
  const wishlists = createRepo<WishlistEntry>();
  const bookmarks = createRepo<MarketplaceBookmark>();
  const downloads = createRepo<DownloadRecord>();
  const purchases = createRepo<MarketplacePurchase>();
  const licenses = createRepo<MarketplaceLicense>();
  const revenue = createRepo<RevenueShareRecord>();
  const moderation = createRepo<ModerationQueueItem>();
  const verification = createRepo<VerificationRequest>();
  const searchIndex = createRepo<SearchDocument & { id: string }>();
  const featured = createRepo<FeaturedPlacement>();

  return {
    creators: {
      save: (p) => creators.save(p),
      findById: (id) => creators.findById(id),
      findByUserId: async (userId) => {
        const match = creators.listAll().find((c) => c.userId === userId);
        return match ? { ...match } : null;
      },
      findBySlug: async (slug) => {
        const match = creators.listAll().find((c) => c.slug === slug);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = creators.listAll();
        if (query?.sellerType) items = items.filter((c) => c.sellerType === query.sellerType);
        if (query?.verificationStatus) items = items.filter((c) => c.verificationStatus === query.verificationStatus);
        if (query?.userId) items = items.filter((c) => c.userId === query.userId);
        if (query?.isActive !== undefined) items = items.filter((c) => c.isActive === query.isActive);
        if (query?.search) {
          const s = query.search.toLowerCase();
          items = items.filter((c) => c.displayName.toLowerCase().includes(s));
        }
        return paginate(items, query);
      },
    },

    publishers: {
      save: (p) => publishers.save(p),
      findById: (id) => publishers.findById(id),
      findByOrganizationId: async (orgId) => {
        const match = publishers.listAll().find((p) => p.organizationId === orgId);
        return match ? { ...match } : null;
      },
      findBySlug: async (slug) => {
        const match = publishers.listAll().find((p) => p.slug === slug);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = publishers.listAll();
        if (query?.sellerType) items = items.filter((p) => p.sellerType === query.sellerType);
        if (query?.organizationId) items = items.filter((p) => p.organizationId === query.organizationId);
        if (query?.isOfficial !== undefined) items = items.filter((p) => p.isOfficial === query.isOfficial);
        if (query?.search) {
          const s = query.search.toLowerCase();
          items = items.filter((p) => p.name.toLowerCase().includes(s));
        }
        return paginate(items, query);
      },
    },

    stores: {
      save: (s) => stores.save(s),
      findById: (id) => stores.findById(id),
      findBySlug: async (slug) => {
        const match = stores.listAll().find((s) => s.slug === slug);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = stores.listAll();
        if (query?.publisherId) items = items.filter((s) => s.publisherId === query.publisherId);
        if (query?.isPublic !== undefined) items = items.filter((s) => s.isPublic === query.isPublic);
        if (query?.isVerified !== undefined) items = items.filter((s) => s.isVerified === query.isVerified);
        return paginate(items, query);
      },
    },

    products: {
      save: (p) => products.save(p),
      findById: (id) => products.findById(id),
      findBySlug: async (slug) => {
        const match = products.listAll().find((p) => p.slug === slug);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = products.listAll();
        if (query?.sellerId) items = items.filter((p) => p.sellerId === query.sellerId);
        if (query?.storeId) items = items.filter((p) => p.storeId === query.storeId);
        if (query?.productType) items = items.filter((p) => p.productType === query.productType);
        if (query?.status) items = items.filter((p) => p.status === query.status);
        if (query?.visibility) items = items.filter((p) => p.visibility === query.visibility);
        if (query?.categoryId) items = items.filter((p) => p.categoryIds.includes(query.categoryId!));
        if (query?.tagId) items = items.filter((p) => p.tagIds.includes(query.tagId!));
        if (query?.isFeatured !== undefined) items = items.filter((p) => p.isFeatured === query.isFeatured);
        if (query?.isOfficial !== undefined) items = items.filter((p) => p.isOfficial === query.isOfficial);
        if (query?.minRating !== undefined) items = items.filter((p) => p.averageRating >= query.minRating!);
        if (query?.search) {
          const s = query.search.toLowerCase();
          items = items.filter(
            (p) =>
              p.title.toLowerCase().includes(s) ||
              (p.description?.toLowerCase().includes(s) ?? false)
          );
        }
        return paginate(items, query);
      },
      delete: (id) => products.delete(id),
    },

    productVersions: {
      save: (v) => productVersions.save(v),
      findById: (id) => productVersions.findById(id),
      findByProductId: async (productId) =>
        productVersions.listAll().filter((v) => v.productId === productId),
      findCurrent: async (productId) => {
        const match = productVersions.listAll().find((v) => v.productId === productId && v.isCurrent);
        return match ? { ...match } : null;
      },
    },

    categories: {
      save: (c) => categories.save(c),
      findById: (id) => categories.findById(id),
      findBySlug: async (slug) => {
        const match = categories.listAll().find((c) => c.slug === slug);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = categories.listAll();
        if (query?.parentId !== undefined) {
          items = items.filter((c) => c.parentId === query.parentId);
        }
        if (query?.isActive !== undefined) items = items.filter((c) => c.isActive === query.isActive);
        return paginate(items, query);
      },
    },

    tags: {
      save: (t) => tags.save(t),
      findById: (id) => tags.findById(id),
      findBySlug: async (slug) => {
        const match = tags.listAll().find((t) => t.slug === slug);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = tags.listAll();
        if (query?.minUsage !== undefined) items = items.filter((t) => t.usageCount >= query.minUsage!);
        if (query?.search) {
          const s = query.search.toLowerCase();
          items = items.filter((t) => t.name.toLowerCase().includes(s));
        }
        return paginate(items, query);
      },
    },

    reviews: {
      save: (r) => reviews.save(r),
      findById: (id) => reviews.findById(id),
      findByProductAndUser: async (productId, userId) => {
        const match = reviews.listAll().find((r) => r.productId === productId && r.userId === userId);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = reviews.listAll();
        if (query?.productId) items = items.filter((r) => r.productId === query.productId);
        if (query?.userId) items = items.filter((r) => r.userId === query.userId);
        if (query?.status) items = items.filter((r) => r.status === query.status);
        return paginate(items, query);
      },
    },

    wishlists: {
      save: (e) => wishlists.save(e),
      findById: (id) => wishlists.findById(id),
      findByUserAndProduct: async (userId, productId) => {
        const match = wishlists.listAll().find((e) => e.userId === userId && e.productId === productId);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        const items = wishlists.listAll().filter((e) => e.userId === query.userId);
        return paginate(items, query);
      },
      delete: (id) => wishlists.delete(id),
    },

    bookmarks: {
      save: (b) => bookmarks.save(b),
      findById: (id) => bookmarks.findById(id),
      findByUserAndProduct: async (userId, productId) => {
        const match = bookmarks.listAll().find((b) => b.userId === userId && b.productId === productId);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = bookmarks.listAll().filter((b) => b.userId === query.userId);
        if (query.productId) items = items.filter((b) => b.productId === query.productId);
        return paginate(items, query);
      },
      delete: (id) => bookmarks.delete(id),
    },

    downloads: {
      save: (d) => downloads.save(d),
      list: async (query) => {
        let items = downloads.listAll();
        if (query?.userId) items = items.filter((d) => d.userId === query.userId);
        if (query?.productId) items = items.filter((d) => d.productId === query.productId);
        return paginate(items, query);
      },
    },

    purchases: {
      save: (p) => purchases.save(p),
      findById: (id) => purchases.findById(id),
      findByUserAndProduct: async (userId, productId) => {
        const match = purchases.listAll().find((p) => p.userId === userId && p.productId === productId);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = purchases.listAll();
        if (query?.userId) items = items.filter((p) => p.userId === query.userId);
        if (query?.productId) items = items.filter((p) => p.productId === query.productId);
        if (query?.organizationId) items = items.filter((p) => p.organizationId === query.organizationId);
        return paginate(items, query);
      },
    },

    licenses: {
      save: (l) => licenses.save(l),
      findById: (id) => licenses.findById(id),
      findByKey: async (key) => {
        const match = licenses.listAll().find((l) => l.licenseKey === key);
        return match ? { ...match } : null;
      },
      list: async (query) => {
        let items = licenses.listAll();
        if (query?.userId) items = items.filter((l) => l.userId === query.userId);
        if (query?.productId) items = items.filter((l) => l.productId === query.productId);
        if (query?.isActive !== undefined) items = items.filter((l) => l.isActive === query.isActive);
        return paginate(items, query);
      },
    },

    revenue: {
      save: (r) => revenue.save(r),
      findById: (id) => revenue.findById(id),
      list: async (query) => {
        let items = revenue.listAll();
        if (query?.sellerId) items = items.filter((r) => r.sellerId === query.sellerId);
        if (query?.productId) items = items.filter((r) => r.productId === query.productId);
        return paginate(items, query);
      },
    },

    moderation: {
      save: (m) => moderation.save(m),
      findById: (id) => moderation.findById(id),
      list: async (query) => {
        let items = moderation.listAll();
        if (query?.status) items = items.filter((m) => m.status === query.status);
        if (query?.entityType) items = items.filter((m) => m.entityType === query.entityType);
        if (query?.assignedTo) items = items.filter((m) => m.assignedTo === query.assignedTo);
        return paginate(items, query);
      },
    },

    verification: {
      save: (v) => verification.save(v),
      findById: (id) => verification.findById(id),
      list: async (query) => {
        let items = verification.listAll();
        if (query?.status) items = items.filter((v) => v.status === query.status);
        if (query?.entityType) items = items.filter((v) => v.entityType === query.entityType);
        return paginate(items, query);
      },
    },

    searchIndex: {
      save: async (doc) => {
        const record = { ...doc, id: doc.productId };
        searchIndex.map.set(doc.productId, record);
        return { ...doc };
      },
      findByProductId: async (productId) => {
        const item = searchIndex.map.get(productId);
        return item ? { ...item } : null;
      },
      listAll: async () => searchIndex.listAll().map(({ id: _id, ...doc }) => doc),
      delete: async (productId) => searchIndex.map.delete(productId),
    },

    featured: {
      save: (f) => featured.save(f),
      findById: (id) => featured.findById(id),
      listActive: async (placementKey) => {
        const now = Date.now();
        return featured
          .listAll()
          .filter((f) => {
            if (!f.isActive) return false;
            if (placementKey && f.placementKey !== placementKey) return false;
            if (f.startsAt && new Date(f.startsAt).getTime() > now) return false;
            if (f.endsAt && new Date(f.endsAt).getTime() < now) return false;
            return true;
          })
          .sort((a, b) => a.sortOrder - b.sortOrder);
      },
    },
  };
}

export const inMemoryMarketplaceStore = createInMemoryMarketplaceStore();
