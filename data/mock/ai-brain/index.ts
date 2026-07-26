/**
 * AI Brain mock data — multi-certification test fixtures.
 * Demonstrates the universal, certification-agnostic architecture.
 */

import type {
  AIMemoryStore,
  CertificationContent,
  ProgressSnapshot,
  StudentProfile,
  UniversalContentCatalog,
} from "@/types/ai-brain";
import { contentEngine } from "@/services/ai-brain/engines/content.engine";

// ── Student Profiles ────────────────────────────────────────────────────

export const mockProfiles: Record<string, StudentProfile> = {
  cfm: {
    id: "user-cfm-001",
    name: "Alex Morgan",
    email: "alex.morgan@email.com",
    preferredLanguage: "en",
    learningStyle: "visual",
    educationLevel: "certification",
    targetCertificationId: "cfm",
    targetCertificationName: "Certified Financial Manager",
    targetExamDate: "2026-09-15",
    dailyAvailableMinutes: 90,
    currentLevel: "intermediate",
    timezone: "America/New_York",
    memberSince: "2026-01-12",
    weeklyGoalHours: 12,
    avatarInitials: "AM",
  },
  pmp: {
    id: "user-pmp-001",
    name: "Sarah Chen",
    email: "sarah.chen@email.com",
    preferredLanguage: "en",
    learningStyle: "reading",
    educationLevel: "certification",
    targetCertificationId: "pmp",
    targetCertificationName: "Project Management Professional",
    targetExamDate: "2026-11-20",
    dailyAvailableMinutes: 60,
    currentLevel: "beginner",
    timezone: "America/Los_Angeles",
    memberSince: "2026-03-01",
    weeklyGoalHours: 10,
    avatarInitials: "SC",
  },
  ielts: {
    id: "user-ielts-001",
    name: "Yuki Tanaka",
    email: "yuki.tanaka@email.com",
    preferredLanguage: "en",
    learningStyle: "auditory",
    educationLevel: "language",
    targetCertificationId: "ielts",
    targetCertificationName: "IELTS Academic",
    targetExamDate: "2026-08-10",
    dailyAvailableMinutes: 45,
    currentLevel: "intermediate",
    timezone: "Asia/Tokyo",
    memberSince: "2026-02-15",
    weeklyGoalHours: 8,
    avatarInitials: "YT",
  },
  sat: {
    id: "user-sat-001",
    name: "Jordan Lee",
    email: "jordan.lee@email.com",
    preferredLanguage: "en",
    learningStyle: "kinesthetic",
    educationLevel: "school",
    targetCertificationId: "sat",
    targetCertificationName: "SAT",
    targetExamDate: "2026-10-03",
    dailyAvailableMinutes: 120,
    currentLevel: "beginner",
    timezone: "America/Chicago",
    memberSince: "2026-04-01",
    weeklyGoalHours: 15,
    avatarInitials: "JL",
  },
};

// ── Certification Content Catalogs ──────────────────────────────────────

export const mockCertificationContent: Record<string, CertificationContent> = {
  pmp: contentEngine.buildFromTopics(
    "pmp",
    "Project Management Professional",
    "PMP",
    "certification",
    [
      "People",
      "Process",
      "Business Environment",
    ],
    [
      { id: "pmp-1", name: "Team Leadership", domain: "People" },
      { id: "pmp-2", name: "Conflict Resolution", domain: "People" },
      { id: "pmp-3", name: "Agile Frameworks", domain: "Process" },
      { id: "pmp-4", name: "Risk Management", domain: "Process" },
      { id: "pmp-5", name: "Stakeholder Engagement", domain: "Business Environment" },
      { id: "pmp-6", name: "Compliance & Governance", domain: "Business Environment" },
    ]
  ),

  ielts: contentEngine.buildFromTopics(
    "ielts",
    "IELTS Academic",
    "IELTS",
    "language",
    ["Reading", "Writing", "Listening", "Speaking"],
    [
      { id: "ielts-r1", name: "Academic Reading Passages", domain: "Reading" },
      { id: "ielts-w1", name: "Task 1: Data Description", domain: "Writing" },
      { id: "ielts-w2", name: "Task 2: Essay Writing", domain: "Writing" },
      { id: "ielts-l1", name: "Lecture Comprehension", domain: "Listening" },
      { id: "ielts-s1", name: "Part 2: Long Turn", domain: "Speaking" },
    ]
  ),

  sat: contentEngine.buildFromTopics(
    "sat",
    "Scholastic Assessment Test",
    "SAT",
    "school",
    ["Reading & Writing", "Math"],
    [
      { id: "sat-rw1", name: "Evidence-Based Reading", domain: "Reading & Writing" },
      { id: "sat-rw2", name: "Standard English Conventions", domain: "Reading & Writing" },
      { id: "sat-m1", name: "Algebra", domain: "Math" },
      { id: "sat-m2", name: "Advanced Math", domain: "Math" },
      { id: "sat-m3", name: "Problem Solving & Data Analysis", domain: "Math" },
    ]
  ),

  cfa: contentEngine.buildFromTopics(
    "cfa",
    "Chartered Financial Analyst Level I",
    "CFA",
    "certification",
    [
      "Ethical Standards",
      "Quantitative Methods",
      "Economics",
      "Financial Reporting",
      "Corporate Finance",
      "Equity Investments",
      "Fixed Income",
      "Derivatives",
      "Alternative Investments",
      "Portfolio Management",
    ],
    [
      { id: "cfa-eth1", name: "Code of Ethics", domain: "Ethical Standards" },
      { id: "cfa-qm1", name: "Time Value of Money", domain: "Quantitative Methods" },
      { id: "cfa-eco1", name: "Supply & Demand", domain: "Economics" },
      { id: "cfa-fr1", name: "Income Statements", domain: "Financial Reporting" },
      { id: "cfa-cf1", name: "Capital Budgeting", domain: "Corporate Finance" },
    ]
  ),
};

// ── Progress Snapshots ──────────────────────────────────────────────────

export const mockProgressSnapshots: Record<string, ProgressSnapshot> = {
  pmp: {
    certificationId: "pmp",
    capturedAt: new Date().toISOString(),
    totalStudyMinutes: 2400,
    totalQuestionsAnswered: 450,
    overallAccuracy: 62,
    overallMastery: 58,
    studyStreak: 7,
    mockExamsCompleted: 1,
    topics: [
      {
        topicId: "pmp-1", topicName: "Team Leadership", domainId: "people",
        domainName: "People", mastery: 72, questionsAnswered: 80, totalQuestions: 120,
        accuracy: 72, lastStudiedAt: "2026-07-24T10:00:00", daysSinceLastStudy: 1,
      },
      {
        topicId: "pmp-3", topicName: "Agile Frameworks", domainId: "process",
        domainName: "Process", mastery: 45, questionsAnswered: 60, totalQuestions: 150,
        accuracy: 45, lastStudiedAt: "2026-07-20T14:00:00", daysSinceLastStudy: 5,
      },
      {
        topicId: "pmp-4", topicName: "Risk Management", domainId: "process",
        domainName: "Process", mastery: 38, questionsAnswered: 40, totalQuestions: 130,
        accuracy: 38, lastStudiedAt: "2026-07-18T09:00:00", daysSinceLastStudy: 7,
      },
    ],
    domains: [
      { domainId: "people", domainName: "People", mastery: 72, topicCount: 2, topicsMastered: 1, accuracy: 72, totalQuestionsAnswered: 80 },
      { domainId: "process", domainName: "Process", mastery: 42, topicCount: 2, topicsMastered: 0, accuracy: 42, totalQuestionsAnswered: 100 },
      { domainId: "business-environment", domainName: "Business Environment", mastery: 55, topicCount: 2, topicsMastered: 0, accuracy: 55, totalQuestionsAnswered: 50 },
    ],
    recentSessions: [],
    recentAttempts: [],
  },

  ielts: {
    certificationId: "ielts",
    capturedAt: new Date().toISOString(),
    totalStudyMinutes: 1800,
    totalQuestionsAnswered: 200,
    overallAccuracy: 70,
    overallMastery: 68,
    studyStreak: 21,
    mockExamsCompleted: 3,
    topics: [
      {
        topicId: "ielts-r1", topicName: "Academic Reading Passages", domainId: "reading",
        domainName: "Reading", mastery: 75, questionsAnswered: 50, totalQuestions: 60,
        accuracy: 75, lastStudiedAt: "2026-07-25T08:00:00", daysSinceLastStudy: 0,
      },
      {
        topicId: "ielts-w2", topicName: "Task 2: Essay Writing", domainId: "writing",
        domainName: "Writing", mastery: 55, questionsAnswered: 30, totalQuestions: 50,
        accuracy: 55, lastStudiedAt: "2026-07-15T16:00:00", daysSinceLastStudy: 10,
      },
      {
        topicId: "ielts-s1", topicName: "Part 2: Long Turn", domainId: "speaking",
        domainName: "Speaking", mastery: 60, questionsAnswered: 20, totalQuestions: 40,
        accuracy: 60, lastStudiedAt: "2026-07-22T11:00:00", daysSinceLastStudy: 3,
      },
    ],
    domains: [
      { domainId: "reading", domainName: "Reading", mastery: 75, topicCount: 1, topicsMastered: 1, accuracy: 75, totalQuestionsAnswered: 50 },
      { domainId: "writing", domainName: "Writing", mastery: 55, topicCount: 2, topicsMastered: 0, accuracy: 55, totalQuestionsAnswered: 50 },
      { domainId: "listening", domainName: "Listening", mastery: 70, topicCount: 1, topicsMastered: 0, accuracy: 70, totalQuestionsAnswered: 40 },
      { domainId: "speaking", domainName: "Speaking", mastery: 60, topicCount: 1, topicsMastered: 0, accuracy: 60, totalQuestionsAnswered: 20 },
    ],
    recentSessions: [],
    recentAttempts: [],
  },
};

// ── Memory Stores ───────────────────────────────────────────────────────

export const mockMemoryStores: Record<string, AIMemoryStore> = {
  pmp: {
    userId: "user-pmp-001",
    certificationId: "pmp",
    studiedTopics: [
      {
        topicId: "pmp-3", topicName: "Agile Frameworks", domainId: "process",
        firstStudiedAt: "2026-06-01T10:00:00", lastStudiedAt: "2026-07-20T14:00:00",
        totalSessions: 8, totalMinutes: 240, peakMastery: 50, currentMastery: 45,
      },
    ],
    mistakes: [
      {
        id: "mistake-pmp-1", topicId: "pmp-4", domainId: "process",
        questionId: "q-pmp-101", questionSummary: "Risk response strategy selection",
        userAnswer: "Accept", correctAnswer: "Transfer",
        explanation: "Insurance is a transfer strategy, not acceptance.",
        occurredAt: "2026-07-18T09:30:00", reviewCount: 1, lastReviewedAt: "2026-07-19T10:00:00", resolved: false,
      },
    ],
    weakConcepts: [
      {
        conceptId: "concept-pmp-1", topicId: "pmp-4", domainId: "process",
        label: "Risk response strategies", failureCount: 3,
        lastFailedAt: "2026-07-18T09:30:00", mastery: 38,
      },
    ],
    learningHistory: [
      {
        id: "hist-pmp-1", certificationId: "pmp", activityType: "question_answered",
        topicId: "pmp-3", domainId: "process",
        description: "Completed 25 Agile practice questions", occurredAt: "2026-07-20T14:00:00",
      },
    ],
    lastUpdatedAt: new Date().toISOString(),
  },
};

// ── Catalog Initialization ──────────────────────────────────────────────

export function initializeMockCatalog(): UniversalContentCatalog {
  const catalog: UniversalContentCatalog = {
    certifications: new Map(),
    uploadedCourses: [],
    version: "1.0.0",
    lastUpdatedAt: new Date().toISOString(),
  };

  for (const [id, content] of Object.entries(mockCertificationContent)) {
    catalog.certifications.set(id, content);
  }

  contentEngine.initialize(catalog);
  return catalog;
}

export function getMockBrainContext(certificationId: keyof typeof mockProfiles) {
  const profile = mockProfiles[certificationId];
  if (!profile) throw new Error(`No mock profile for: ${certificationId}`);

  const content =
    mockCertificationContent[certificationId] ??
    contentEngine.getCertification(certificationId);

  if (!content) {
    throw new Error(`No mock content for: ${certificationId}`);
  }

  return {
    profile,
    progress: mockProgressSnapshots[certificationId] ?? {
      certificationId,
      capturedAt: new Date().toISOString(),
      totalStudyMinutes: 0,
      totalQuestionsAnswered: 0,
      overallAccuracy: 0,
      overallMastery: 0,
      studyStreak: 0,
      mockExamsCompleted: 0,
      topics: [],
      domains: [],
      recentSessions: [],
      recentAttempts: [],
    },
    content,
    memory: mockMemoryStores[certificationId] ?? {
      userId: profile.id,
      certificationId,
      studiedTopics: [],
      mistakes: [],
      weakConcepts: [],
      learningHistory: [],
      lastUpdatedAt: new Date().toISOString(),
    },
  };
}
