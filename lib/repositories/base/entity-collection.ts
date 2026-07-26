/**
 * Generic Prisma entity collection — typed JSON persistence for platform modules.
 */

import type { PlatformModule } from "@/lib/generated/prisma";
import { prisma } from "@/lib/db/prisma";

import { cloneEntity, parsePayload, asJsonValue } from "./utils";

export type EntityIndexFields = {
  ownerId?: string;
  parentId?: string;
  slug?: string;
  status?: string;
  lookupKey?: string;
};

export type PrismaEntityCollection<T extends { id: string }> = {
  save(entity: T): Promise<T>;
  findById(id: string): Promise<T | null>;
  findOne(predicate: (item: T) => boolean): Promise<T | null>;
  listAll(): Promise<T[]>;
  filter(predicate: (item: T) => boolean): Promise<T[]>;
  delete(id: string): Promise<boolean>;
  softDelete(id: string): Promise<boolean>;
};

export function createPrismaEntityCollection<T extends { id: string }>(
  module: PlatformModule,
  entityType: string,
  extractIndex?: (entity: T) => EntityIndexFields
): PrismaEntityCollection<T> {
  const whereBase = {
    module,
    entityType,
    deletedAt: null,
  } as const;

  async function loadAll(): Promise<T[]> {
    const rows = await prisma.platformEntity.findMany({
      where: whereBase,
      orderBy: { updatedAt: "desc" },
    });
    return rows.map((row) => cloneEntity(parsePayload<T>(row.payload)));
  }

  return {
    async save(entity: T): Promise<T> {
      const index = extractIndex?.(entity) ?? {};
      await prisma.platformEntity.upsert({
        where: {
          module_entityType_entityId: {
            module,
            entityType,
            entityId: entity.id,
          },
        },
        create: {
          module,
          entityType,
          entityId: entity.id,
          ownerId: index.ownerId ?? null,
          parentId: index.parentId ?? null,
          slug: index.slug ?? null,
          status: index.status ?? null,
          lookupKey: index.lookupKey ?? null,
          payload: asJsonValue(entity),
        },
        update: {
          ownerId: index.ownerId ?? null,
          parentId: index.parentId ?? null,
          slug: index.slug ?? null,
          status: index.status ?? null,
          lookupKey: index.lookupKey ?? null,
          payload: asJsonValue(entity),
          deletedAt: null,
        },
      });
      return cloneEntity(entity);
    },

    async findById(id: string): Promise<T | null> {
      const row = await prisma.platformEntity.findFirst({
        where: { ...whereBase, entityId: id },
      });
      return row ? cloneEntity(parsePayload<T>(row.payload)) : null;
    },

    async findOne(predicate: (item: T) => boolean): Promise<T | null> {
      const items = await loadAll();
      const match = items.find(predicate);
      return match ? cloneEntity(match) : null;
    },

    async listAll(): Promise<T[]> {
      return loadAll();
    },

    async filter(predicate: (item: T) => boolean): Promise<T[]> {
      const items = await loadAll();
      return items.filter(predicate).map(cloneEntity);
    },

    async delete(id: string): Promise<boolean> {
      try {
        await prisma.platformEntity.delete({
          where: {
            module_entityType_entityId: {
              module,
              entityType,
              entityId: id,
            },
          },
        });
        return true;
      } catch {
        return false;
      }
    },

    async softDelete(id: string): Promise<boolean> {
      try {
        await prisma.platformEntity.update({
          where: {
            module_entityType_entityId: {
              module,
              entityType,
              entityId: id,
            },
          },
          data: { deletedAt: new Date() },
        });
        return true;
      } catch {
        return false;
      }
    },
  };
}

export async function findEntityByLookupKey<T extends { id: string }>(
  module: PlatformModule,
  entityType: string,
  lookupKey: string
): Promise<T | null> {
  const row = await prisma.platformEntity.findFirst({
    where: {
      module,
      entityType,
      lookupKey,
      deletedAt: null,
    },
  });
  return row ? cloneEntity(parsePayload<T>(row.payload)) : null;
}

export async function findEntityBySlug<T extends { id: string }>(
  module: PlatformModule,
  entityType: string,
  slug: string
): Promise<T | null> {
  const row = await prisma.platformEntity.findFirst({
    where: {
      module,
      entityType,
      slug,
      deletedAt: null,
    },
  });
  return row ? cloneEntity(parsePayload<T>(row.payload)) : null;
}
