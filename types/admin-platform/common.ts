/**
 * Enterprise Admin Platform — shared primitive types.
 */

/** Opaque entity identifier. */
export type EntityId = string;

/** ISO 8601 timestamp string. */
export type IsoTimestamp = string;

/** Actor performing an admin action. */
export type AdminActor = {
  userId: EntityId;
  email?: string;
  roles: string[];
  permissions: string[];
};

/** Soft-delete metadata attached to admin entities. */
export type SoftDeleteMeta = {
  deletedAt: IsoTimestamp | null;
  deletedBy: EntityId | null;
  isDeleted: boolean;
};

/** Version history entry for admin entities. */
export type VersionRecord<T = Record<string, unknown>> = {
  version: number;
  entityId: EntityId;
  snapshot: T;
  changedBy: EntityId;
  changedAt: IsoTimestamp;
  changeSummary?: string;
};

/** Base timestamps for admin entities. */
export type AdminTimestamps = {
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
};
