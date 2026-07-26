import type { CertificationId } from "../certification";
import type { ContentSource, ContentType, EducationLevel } from "./common";

export type ContentTopic = {
  id: string;
  name: string;
  domainId: string;
  description?: string;
  estimatedMinutes: number;
  difficulty: "easy" | "medium" | "hard";
  prerequisites: string[];
  tags: string[];
};

export type ContentDomain = {
  id: string;
  name: string;
  description?: string;
  weight: number;
  topicIds: string[];
  order: number;
};

export type ContentModule = {
  id: string;
  title: string;
  domainId: string;
  topicId: string;
  contentType: ContentType;
  durationMinutes: number;
  questionCount?: number;
  source: ContentSource;
  description?: string;
};

export type CertificationContent = {
  certificationId: CertificationId;
  name: string;
  shortName: string;
  educationLevel: EducationLevel;
  domains: ContentDomain[];
  topics: ContentTopic[];
  modules: ContentModule[];
  passingScore?: number;
  examDurationMinutes?: number;
  totalQuestions?: number;
};

export type UniversalContentCatalog = {
  certifications: Map<string, CertificationContent>;
  uploadedCourses: CertificationContent[];
  version: string;
  lastUpdatedAt: string;
};

export type ContentSearchQuery = {
  certificationId: CertificationId;
  domainId?: string;
  topicId?: string;
  contentType?: ContentType;
  difficulty?: "easy" | "medium" | "hard";
  query?: string;
};

export type ContentSearchResult = {
  topics: ContentTopic[];
  modules: ContentModule[];
  domains: ContentDomain[];
};
