/**
 * Universal Content Engine — certification-agnostic content catalog.
 * Supports any exam, course, or uploaded content without hardcoded logic.
 */

import type {
  CertificationContent,
  ContentDomain,
  ContentModule,
  ContentSearchQuery,
  ContentSearchResult,
  ContentTopic,
  UniversalContentCatalog,
} from "@/types/ai-brain";

let catalog: UniversalContentCatalog = {
  certifications: new Map(),
  uploadedCourses: [],
  version: "1.0.0",
  lastUpdatedAt: new Date().toISOString(),
};

export const contentEngine = {
  initialize(newCatalog: UniversalContentCatalog): void {
    catalog = newCatalog;
  },

  registerCertification(content: CertificationContent): void {
    catalog.certifications.set(content.certificationId, content);
    catalog.lastUpdatedAt = new Date().toISOString();
  },

  registerUploadedCourse(content: CertificationContent): void {
    catalog.uploadedCourses.push(content);
    catalog.lastUpdatedAt = new Date().toISOString();
  },

  getCertification(certificationId: string): CertificationContent | null {
    return (
      catalog.certifications.get(certificationId) ??
      catalog.uploadedCourses.find((c) => c.certificationId === certificationId) ??
      null
    );
  },

  getAllCertifications(): CertificationContent[] {
    return [
      ...catalog.certifications.values(),
      ...catalog.uploadedCourses,
    ];
  },

  getDomains(certificationId: string): ContentDomain[] {
    const cert = this.getCertification(certificationId);
    return cert?.domains ?? [];
  },

  getTopics(certificationId: string, domainId?: string): ContentTopic[] {
    const cert = this.getCertification(certificationId);
    if (!cert) return [];
    if (!domainId) return cert.topics;
    return cert.topics.filter((t) => t.domainId === domainId);
  },

  getModules(
    certificationId: string,
    filters?: { domainId?: string; topicId?: string }
  ): ContentModule[] {
    const cert = this.getCertification(certificationId);
    if (!cert) return [];

    let modules = cert.modules;
    if (filters?.domainId) {
      modules = modules.filter((m) => m.domainId === filters.domainId);
    }
    if (filters?.topicId) {
      modules = modules.filter((m) => m.topicId === filters.topicId);
    }
    return modules;
  },

  search(query: ContentSearchQuery): ContentSearchResult {
    const cert = this.getCertification(query.certificationId);
    if (!cert) {
      return { topics: [], modules: [], domains: [] };
    }

    let topics = cert.topics;
    let modules = cert.modules;
    let domains = cert.domains;

    if (query.domainId) {
      topics = topics.filter((t) => t.domainId === query.domainId);
      modules = modules.filter((m) => m.domainId === query.domainId);
      domains = domains.filter((d) => d.id === query.domainId);
    }

    if (query.topicId) {
      topics = topics.filter((t) => t.id === query.topicId);
      modules = modules.filter((m) => m.topicId === query.topicId);
    }

    if (query.contentType) {
      modules = modules.filter((m) => m.contentType === query.contentType);
    }

    if (query.difficulty) {
      topics = topics.filter((t) => t.difficulty === query.difficulty);
    }

    if (query.query) {
      const q = query.query.toLowerCase();
      topics = topics.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.tags.some((tag) => tag.toLowerCase().includes(q))
      );
      modules = modules.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          (m.description?.toLowerCase().includes(q) ?? false)
      );
      domains = domains.filter(
        (d) =>
          d.name.toLowerCase().includes(q) ||
          (d.description?.toLowerCase().includes(q) ?? false)
      );
    }

    return { topics, modules, domains };
  },

  buildFromTopics(
    certificationId: string,
    name: string,
    shortName: string,
    educationLevel: CertificationContent["educationLevel"],
    domainNames: string[],
    topics: { id: string; name: string; domain: string; mastery?: number }[]
  ): CertificationContent {
    const domains: ContentDomain[] = domainNames.map((name, index) => ({
      id: `domain-${index + 1}`,
      name,
      weight: Math.round(100 / domainNames.length),
      topicIds: topics
        .filter((t) => t.domain === name)
        .map((t) => t.id),
      order: index + 1,
    }));

    const domainNameToId = new Map(domains.map((d) => [d.name, d.id]));

    const contentTopics: ContentTopic[] = topics.map((t) => ({
      id: t.id,
      name: t.name,
      domainId: domainNameToId.get(t.domain) ?? "unknown",
      estimatedMinutes: 30,
      difficulty: "medium" as const,
      prerequisites: [],
      tags: [t.domain, shortName],
    }));

    const modules: ContentModule[] = contentTopics.map((t) => ({
      id: `module-${t.id}`,
      title: t.name,
      domainId: t.domainId,
      topicId: t.id,
      contentType: "lesson" as const,
      durationMinutes: t.estimatedMinutes,
      source: "platform" as const,
    }));

    return {
      certificationId,
      name,
      shortName,
      educationLevel,
      domains,
      topics: contentTopics,
      modules,
    };
  },

  getCatalogInfo(): { version: string; certificationCount: number; lastUpdatedAt: string } {
    return {
      version: catalog.version,
      certificationCount:
        catalog.certifications.size + catalog.uploadedCourses.length,
      lastUpdatedAt: catalog.lastUpdatedAt,
    };
  },
} as const;
