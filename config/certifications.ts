/**
 * Certification registry — single source of truth for supported exams.
 * Add new certifications here; feature modules resolve data via services by cert ID.
 */

import type { CertificationConfig } from "@/types";

export const certifications: Record<string, CertificationConfig> = {
  cfm: {
    id: "cfm",
    slug: "cfm",
    name: "Certified Financial Manager (CFM)",
    shortName: "CFM",
    description: "IMA Certified Financial Manager exam preparation",
  },
  // Future: cma, cpa, etc.
};

export const defaultCertificationId = "cfm";

export function getCertification(id: string): CertificationConfig | undefined {
  return certifications[id];
}

export function getCertificationOrThrow(id: string): CertificationConfig {
  const cert = certifications[id];
  if (!cert) {
    throw new Error(`Unknown certification: ${id}`);
  }
  return cert;
}
