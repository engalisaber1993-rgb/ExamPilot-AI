/**
 * Enterprise AI Marketplace — enterprise licensing service.
 */

import type { IEamEnterpriseService, IEamStore } from "@/types/enterprise-ai-marketplace";
import { EamLicenseStatus } from "@/types/enterprise-ai-marketplace";

import { eamNotFound, eamSuccess, generateEamId, generateLicenseKey, nowIso } from "../utils/eam.utils";

export function createEamEnterpriseService(store: IEamStore): IEamEnterpriseService {
  return {
    async purchaseLicense(organizationId, listingId, purchasedBy, seatLimit) {
      const listing = await store.listings.findById(listingId);
      if (!listing) return eamNotFound("Listing", listingId);

      const license = await store.licenses.save({
        id: generateEamId(),
        organizationId,
        listingId,
        licenseKey: generateLicenseKey(),
        status: EamLicenseStatus.ACTIVE,
        seatLimit,
        activatedSeats: 0,
        purchasedBy,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      });

      return eamSuccess(license);
    },

    async assignContent(licenseId, userId, assignedBy) {
      const license = await store.licenses.findById(licenseId);
      if (!license) return eamNotFound("License", licenseId);
      if (license.activatedSeats >= license.seatLimit) {
        return eamNotFound("License seats", licenseId);
      }

      const assignment = await store.assignments.save({
        id: generateEamId(),
        licenseId,
        userId,
        assignedBy,
        completionPct: 0,
        assignedAt: nowIso(),
      });

      await store.licenses.save({
        ...license,
        activatedSeats: license.activatedSeats + 1,
        updatedAt: nowIso(),
      });

      await store.library.save({
        id: generateEamId(),
        userId,
        listingId: license.listingId,
        licenseId,
        progressPct: 0,
        acquiredAt: nowIso(),
      });

      return eamSuccess(assignment);
    },

    async trackCompletion(assignmentId, completionPct) {
      const all = await store.assignments.list({ pageSize: 1000 });
      const assignment = all.items.find((a) => a.id === assignmentId);
      if (!assignment) return eamNotFound("Assignment", assignmentId);

      const updated = await store.assignments.save({
        ...assignment,
        completionPct,
        completedAt: completionPct >= 100 ? nowIso() : assignment.completedAt,
      });

      const library = await store.library.findByUserAndListing(assignment.userId, "");
      void library;
      const license = await store.licenses.findById(assignment.licenseId);
      if (license) {
        const libEntry = await store.library.findByUserAndListing(assignment.userId, license.listingId);
        if (libEntry) {
          await store.library.save({ ...libEntry, progressPct: completionPct, lastAccessAt: nowIso() });
        }
      }

      return eamSuccess(updated);
    },

    async listAssignments(query) {
      return eamSuccess(await store.assignments.list(query));
    },

    async getOrgAnalytics(organizationId) {
      const licenses = await store.licenses.list({ organizationId, pageSize: 1000 });
      const assignments = await Promise.all(
        licenses.items.map((l) => store.assignments.list({ licenseId: l.id, pageSize: 1000 }))
      );
      const totalAssignments = assignments.reduce((s, a) => s + a.total, 0);
      const completed = assignments.flatMap((a) => a.items).filter((a) => (a.completionPct ?? 0) >= 100).length;

      return eamSuccess({
        organizationId,
        totalLicenses: licenses.total,
        totalAssignments,
        completedAssignments: completed,
        completionRate: totalAssignments > 0 ? Math.round((completed / totalAssignments) * 100) : 0,
      });
    },
  };
}
