/** Certification registry types — extend when adding CPA, CMA, etc. */

export type CertificationId = "cfm" | string;

export type CertificationConfig = {
  id: CertificationId;
  slug: string;
  name: string;
  shortName: string;
  description: string;
  /** ISO date or null when user has not set an exam date */
  defaultExamDate?: string;
};
