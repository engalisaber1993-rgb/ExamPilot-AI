import "dotenv/config";

import { createHash } from "node:crypto";

import bcrypt from "bcryptjs";

import {
  achievements as mockAchievements,
  dashboardStats,
  flashcards as mockFlashcards,
  mockExams as mockMockExams,
  recentActivity,
  topics as mockTopics,
  upcomingStudyPlan,
  userProfile,
} from "@/data/mock/cfm";
import {
  AchievementCategory,
  ContentStatus,
  DifficultyLevel,
  EnrollmentStatus,
  Language,
  MockExamMode,
  ProgressEntityType,
  StudySessionType,
  Visibility,
  type Prisma,
} from "@/lib/generated/prisma";
import { PERMISSION_DEFINITIONS, SYSTEM_ROLES } from "@/lib/auth/permissions";
import { prisma } from "@/lib/db/prisma";
import { prismaBillingStore } from "@/lib/repositories/default-stores";
import { createDefaultPlanCatalog } from "@/services/billing-platform/factory/billing.factory";
import type { ActivityType } from "@/types/activity";
import type { FlashcardDifficulty } from "@/types/flashcard";
import type { MockExamDifficulty } from "@/types/mock-exam";

const DEFAULT_USER_ID = "00000000-0000-4000-8000-000000000001";
const DEMO_USER_EMAIL = "alex.morgan@email.com";
const DEMO_PASSWORD = "password123";

const DEMO_NAMESPACE = "00000000-0000-4000-8000-000000000000";
const CFM_CERT_ID = "00000000-0000-4000-8000-000000000010";
const DEMO_PROFILE_ID = "00000000-0000-4000-8000-000000000011";
const DEMO_ENROLLMENT_ID = "00000000-0000-4000-8000-000000000012";
const DEMO_STUDY_PLAN_ID = "00000000-0000-4000-8000-000000000013";
const DEMO_FLASHCARD_DECK_ID = "00000000-0000-4000-8000-000000000014";
const DEMO_READINESS_SCORE_ID = "00000000-0000-4000-8000-000000000015";

type SeedSummary = {
  permissions: number;
  roles: number;
  billingPlans: number;
  user: boolean;
  profile: boolean;
  certification: boolean;
  enrollment: boolean;
  topics: number;
  progressRecords: number;
  flashcardDeck: boolean;
  flashcards: number;
  achievements: number;
  userAchievements: number;
  studyPlan: boolean;
  studyPlanItems: number;
  mockExams: number;
  dailyActivities: number;
  readinessScores: number;
  studySessions: number;
  xpHistoryEntries: number;
};

function demoUuid(key: string): string {
  const hash = createHash("sha256").update(`${DEMO_NAMESPACE}:${key}`).digest("hex");
  const variant = ((parseInt(hash.slice(16, 18), 16) & 0x3f) | 0x80).toString(16).padStart(2, "0");

  return [
    hash.slice(0, 8),
    hash.slice(8, 12),
    `4${hash.slice(13, 16)}`,
    `${variant}${hash.slice(18, 20)}`,
    hash.slice(20, 32),
  ].join("-");
}

function parseDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function parseDateTime(value: string): Date {
  return new Date(value.endsWith("Z") ? value : `${value}Z`);
}

function toJson(value: Record<string, unknown>): Prisma.InputJsonValue {
  return value as Prisma.InputJsonValue;
}

function mapFlashcardDifficulty(difficulty: FlashcardDifficulty): DifficultyLevel {
  switch (difficulty) {
    case "easy":
      return DifficultyLevel.EASY;
    case "hard":
      return DifficultyLevel.HARD;
    default:
      return DifficultyLevel.MEDIUM;
  }
}

function mapMockExamMode(difficulty: MockExamDifficulty): MockExamMode {
  switch (difficulty) {
    case "adaptive":
      return MockExamMode.ADAPTIVE;
    case "challenging":
      return MockExamMode.CHALLENGING;
    default:
      return MockExamMode.STANDARD;
  }
}

function mapActivityType(type: ActivityType): StudySessionType {
  switch (type) {
    case "mock_exam":
      return StudySessionType.MOCK_EXAM;
    case "practice":
      return StudySessionType.PRACTICE;
    case "flashcard":
      return StudySessionType.FLASHCARD;
    case "review":
      return StudySessionType.REVIEW;
    default:
      return StudySessionType.READING;
  }
}

function achievementCategory(slug: string): AchievementCategory {
  if (slug.includes("streak") || slug === "ach-2" || slug === "ach-7") {
    return AchievementCategory.STREAK;
  }
  if (slug === "ach-3") return AchievementCategory.MOCK_EXAM;
  if (slug === "ach-5") return AchievementCategory.PRACTICE;
  if (slug === "ach-1") return AchievementCategory.STUDY;
  return AchievementCategory.MASTERY;
}

async function seedRbac(): Promise<{ permissions: number; roles: number }> {
  for (const def of PERMISSION_DEFINITIONS) {
    await prisma.permission.upsert({
      where: { slug: def.slug },
      create: def,
      update: {
        name: def.name,
        description: def.description,
        resource: def.resource,
        action: def.action,
      },
    });
  }

  let roleCount = 0;
  for (const roleDef of SYSTEM_ROLES) {
    const existing = await prisma.role.findFirst({
      where: { slug: roleDef.slug, organizationId: null, isSystem: true },
    });

    const role = existing
      ? await prisma.role.update({
          where: { id: existing.id },
          data: {
            displayName: roleDef.displayName,
            description: roleDef.description,
          },
        })
      : await prisma.role.create({
          data: {
            slug: roleDef.slug,
            type: roleDef.type,
            displayName: roleDef.displayName,
            description: roleDef.description,
            isSystem: true,
            organizationId: null,
          },
        });

    roleCount += 1;

    for (const permSlug of roleDef.permissions) {
      const permission = await prisma.permission.findUnique({
        where: { slug: permSlug },
      });

      if (permission) {
        await prisma.rolePermission.upsert({
          where: {
            roleId_permissionId: {
              roleId: role.id,
              permissionId: permission.id,
            },
          },
          create: {
            roleId: role.id,
            permissionId: permission.id,
          },
          update: {},
        });
      }
    }
  }

  return { permissions: PERMISSION_DEFINITIONS.length, roles: roleCount };
}

async function seedBillingPlans(): Promise<number> {
  const existing = await prismaBillingStore.plans.list({ pageSize: 1 });
  if (existing.total > 0) return existing.total;

  const plans = createDefaultPlanCatalog();
  for (const plan of plans) {
    await prismaBillingStore.plans.save(plan);
  }
  return plans.length;
}

async function seedDemoUser(): Promise<void> {
  const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);

  await prisma.user.upsert({
    where: { id: DEFAULT_USER_ID },
    create: {
      id: DEFAULT_USER_ID,
      email: DEMO_USER_EMAIL,
      name: userProfile.name,
      passwordHash,
      isActive: true,
    },
    update: {
      email: DEMO_USER_EMAIL,
      name: userProfile.name,
      passwordHash,
      isActive: true,
      deletedAt: null,
    },
  });

  const studentRole = await prisma.role.findFirst({
    where: { slug: "student", organizationId: null, isSystem: true },
  });

  if (studentRole) {
    await prisma.userRole.upsert({
      where: {
        userId_roleId: {
          userId: DEFAULT_USER_ID,
          roleId: studentRole.id,
        },
      },
      create: {
        userId: DEFAULT_USER_ID,
        roleId: studentRole.id,
      },
      update: {},
    });
  }
}

async function seedCertification(): Promise<string> {
  const certification = await prisma.certification.upsert({
    where: { slug: "cfm" },
    create: {
      id: CFM_CERT_ID,
      slug: "cfm",
      code: "CFM",
      status: ContentStatus.PUBLISHED,
      visibility: Visibility.PUBLIC,
      sortOrder: 1,
      metadata: toJson({ source: "demo-seed" }),
    },
    update: {
      code: "CFM",
      status: ContentStatus.PUBLISHED,
      visibility: Visibility.PUBLIC,
      deletedAt: null,
    },
  });

  await prisma.certificationTranslation.upsert({
    where: {
      certificationId_locale: {
        certificationId: certification.id,
        locale: Language.EN,
      },
    },
    create: {
      certificationId: certification.id,
      locale: Language.EN,
      name: userProfile.certification,
      shortName: "CFM",
      description: "Certified Financial Manager exam preparation track.",
    },
    update: {
      name: userProfile.certification,
      shortName: "CFM",
      description: "Certified Financial Manager exam preparation track.",
    },
  });

  return certification.id;
}

async function seedProfile(certificationId: string): Promise<void> {
  await prisma.profile.upsert({
    where: { userId: DEFAULT_USER_ID },
    create: {
      id: DEMO_PROFILE_ID,
      userId: DEFAULT_USER_ID,
      avatarInitials: userProfile.avatarInitials,
      language: Language.EN,
      certificationId,
      examDate: parseDate(userProfile.examDate),
      memberSince: parseDate(userProfile.memberSince),
      onboardingDone: true,
    },
    update: {
      avatarInitials: userProfile.avatarInitials,
      certificationId,
      examDate: parseDate(userProfile.examDate),
      memberSince: parseDate(userProfile.memberSince),
      onboardingDone: true,
      deletedAt: null,
    },
  });
}

async function seedEnrollment(certificationId: string): Promise<void> {
  await prisma.enrollment.upsert({
    where: { id: DEMO_ENROLLMENT_ID },
    create: {
      id: DEMO_ENROLLMENT_ID,
      userId: DEFAULT_USER_ID,
      certificationId,
      status: EnrollmentStatus.ACTIVE,
      enrolledAt: parseDate(userProfile.memberSince),
      startedAt: parseDate(userProfile.memberSince),
      progressPct: dashboardStats.overallProgress,
    },
    update: {
      certificationId,
      status: EnrollmentStatus.ACTIVE,
      progressPct: dashboardStats.overallProgress,
      deletedAt: null,
    },
  });
}

async function seedTopics(): Promise<{ topics: number; progressRecords: number }> {
  let topicCount = 0;

  for (const [index, topic] of mockTopics.entries()) {
    const topicId = demoUuid(`topic:${topic.id}`);

    await prisma.topic.upsert({
      where: { id: topicId },
      create: {
        id: topicId,
        slug: topic.id,
        status: ContentStatus.PUBLISHED,
        sortOrder: index,
        metadata: toJson({
          domain: topic.domain,
          mockId: topic.id,
        }),
      },
      update: {
        slug: topic.id,
        status: ContentStatus.PUBLISHED,
        sortOrder: index,
        metadata: toJson({
          domain: topic.domain,
          mockId: topic.id,
        }),
        deletedAt: null,
      },
    });

    await prisma.topicTranslation.upsert({
      where: {
        topicId_locale: {
          topicId,
          locale: Language.EN,
        },
      },
      create: {
        topicId,
        locale: Language.EN,
        name: topic.name,
      },
      update: {
        name: topic.name,
      },
    });

    const correctCount = Math.round((topic.mastery / 100) * topic.questionsAnswered);

    await prisma.progress.upsert({
      where: {
        userId_entityType_entityId: {
          userId: DEFAULT_USER_ID,
          entityType: ProgressEntityType.TOPIC,
          entityId: topicId,
        },
      },
      create: {
        userId: DEFAULT_USER_ID,
        entityType: ProgressEntityType.TOPIC,
        entityId: topicId,
        mastery: topic.mastery,
        completionPct: Math.round((topic.questionsAnswered / topic.totalQuestions) * 100),
        questionsAnswered: topic.questionsAnswered,
        questionsCorrect: correctCount,
        metadata: toJson({
          domain: topic.domain,
          totalQuestions: topic.totalQuestions,
          mockId: topic.id,
        }),
      },
      update: {
        mastery: topic.mastery,
        completionPct: Math.round((topic.questionsAnswered / topic.totalQuestions) * 100),
        questionsAnswered: topic.questionsAnswered,
        questionsCorrect: correctCount,
        metadata: toJson({
          domain: topic.domain,
          totalQuestions: topic.totalQuestions,
          mockId: topic.id,
        }),
        deletedAt: null,
      },
    });

    topicCount += 1;
  }

  return { topics: topicCount, progressRecords: topicCount };
}

function resolveTopicIdByName(name: string): string | undefined {
  const match = mockTopics.find((topic) => topic.name === name || topic.domain === name);
  return match ? demoUuid(`topic:${match.id}`) : undefined;
}

async function seedFlashcards(): Promise<{ deck: boolean; cards: number }> {
  await prisma.flashcardDeck.upsert({
    where: { id: DEMO_FLASHCARD_DECK_ID },
    create: {
      id: DEMO_FLASHCARD_DECK_ID,
      userId: DEFAULT_USER_ID,
      slug: "cfm-demo-deck",
      status: ContentStatus.PUBLISHED,
      visibility: Visibility.PRIVATE,
      cardCount: mockFlashcards.length,
      metadata: toJson({ certificationSlug: "cfm" }),
    },
    update: {
      userId: DEFAULT_USER_ID,
      slug: "cfm-demo-deck",
      status: ContentStatus.PUBLISHED,
      cardCount: mockFlashcards.length,
      deletedAt: null,
    },
  });

  await prisma.flashcardDeckTranslation.upsert({
    where: {
      flashcardDeckId_locale: {
        flashcardDeckId: DEMO_FLASHCARD_DECK_ID,
        locale: Language.EN,
      },
    },
    create: {
      flashcardDeckId: DEMO_FLASHCARD_DECK_ID,
      locale: Language.EN,
      title: "CFM Demo Flashcards",
      description: "Core CFM concepts for spaced repetition review.",
    },
    update: {
      title: "CFM Demo Flashcards",
      description: "Core CFM concepts for spaced repetition review.",
    },
  });

  let cardCount = 0;

  for (const [index, card] of mockFlashcards.entries()) {
    const flashcardId = demoUuid(`flashcard:${card.id}`);
    const topicId = resolveTopicIdByName(card.topic);

    await prisma.flashcard.upsert({
      where: { id: flashcardId },
      create: {
        id: flashcardId,
        deckId: DEMO_FLASHCARD_DECK_ID,
        topicId,
        difficulty: mapFlashcardDifficulty(card.difficulty),
        sortOrder: index,
        metadata: toJson({
          domain: card.topic,
          mockId: card.id,
        }),
      },
      update: {
        deckId: DEMO_FLASHCARD_DECK_ID,
        topicId,
        difficulty: mapFlashcardDifficulty(card.difficulty),
        sortOrder: index,
        metadata: toJson({
          domain: card.topic,
          mockId: card.id,
        }),
        deletedAt: null,
      },
    });

    await prisma.flashcardTranslation.upsert({
      where: {
        flashcardId_locale: {
          flashcardId,
          locale: Language.EN,
        },
      },
      create: {
        flashcardId,
        locale: Language.EN,
        front: card.front,
        back: card.back,
      },
      update: {
        front: card.front,
        back: card.back,
      },
    });

    if (card.lastReviewed) {
      await prisma.flashcardProgress.upsert({
        where: {
          userId_flashcardId: {
            userId: DEFAULT_USER_ID,
            flashcardId,
          },
        },
        create: {
          userId: DEFAULT_USER_ID,
          flashcardId,
          lastReviewedAt: parseDate(card.lastReviewed),
          nextReviewAt: parseDate(card.lastReviewed),
        },
        update: {
          lastReviewedAt: parseDate(card.lastReviewed),
          nextReviewAt: parseDate(card.lastReviewed),
        },
      });
    }

    cardCount += 1;
  }

  return { deck: true, cards: cardCount };
}

async function seedAchievements(
  certificationId: string
): Promise<{ achievements: number; userAchievements: number }> {
  let achievementCount = 0;
  let userAchievementCount = 0;

  for (const [index, achievement] of mockAchievements.entries()) {
    const achievementRecord = await prisma.achievement.upsert({
      where: { slug: achievement.id },
      create: {
        id: demoUuid(`achievement:${achievement.id}`),
        slug: achievement.id,
        category: achievementCategory(achievement.id),
        certificationId,
        icon: achievement.icon,
        xpReward: achievement.unlocked ? 100 : 0,
        sortOrder: index,
        isActive: true,
      },
      update: {
        category: achievementCategory(achievement.id),
        certificationId,
        icon: achievement.icon,
        sortOrder: index,
        isActive: true,
        deletedAt: null,
      },
    });

    await prisma.achievementTranslation.upsert({
      where: {
        achievementId_locale: {
          achievementId: achievementRecord.id,
          locale: Language.EN,
        },
      },
      create: {
        achievementId: achievementRecord.id,
        locale: Language.EN,
        title: achievement.title,
        description: achievement.description,
      },
      update: {
        title: achievement.title,
        description: achievement.description,
      },
    });

    await prisma.userAchievement.upsert({
      where: {
        userId_achievementId: {
          userId: DEFAULT_USER_ID,
          achievementId: achievementRecord.id,
        },
      },
      create: {
        userId: DEFAULT_USER_ID,
        achievementId: achievementRecord.id,
        progress: achievement.progress ?? (achievement.unlocked ? 100 : 0),
        unlockedAt: achievement.unlockedAt ? parseDate(achievement.unlockedAt) : null,
      },
      update: {
        progress: achievement.progress ?? (achievement.unlocked ? 100 : 0),
        unlockedAt: achievement.unlockedAt ? parseDate(achievement.unlockedAt) : null,
      },
    });

    achievementCount += 1;
    userAchievementCount += 1;
  }

  return { achievements: achievementCount, userAchievements: userAchievementCount };
}

async function seedStudyPlan(certificationId: string): Promise<{ plan: boolean; items: number }> {
  await prisma.studyPlan.upsert({
    where: { id: DEMO_STUDY_PLAN_ID },
    create: {
      id: DEMO_STUDY_PLAN_ID,
      userId: DEFAULT_USER_ID,
      certificationId,
      targetExamDate: parseDate(userProfile.examDate),
      weeklyGoalHours: dashboardStats.weeklyGoalHours,
      isActive: true,
    },
    update: {
      certificationId,
      targetExamDate: parseDate(userProfile.examDate),
      weeklyGoalHours: dashboardStats.weeklyGoalHours,
      isActive: true,
      deletedAt: null,
    },
  });

  let itemCount = 0;

  for (const [index, item] of upcomingStudyPlan.entries()) {
    const itemId = demoUuid(`study-plan-item:${item.id}`);

    await prisma.studyPlanItem.upsert({
      where: { id: itemId },
      create: {
        id: itemId,
        studyPlanId: DEMO_STUDY_PLAN_ID,
        title: item.title,
        durationMinutes: item.duration,
        scheduledAt: parseDateTime(item.scheduledAt),
        completedAt: item.completed ? parseDateTime(item.scheduledAt) : null,
        sortOrder: index,
        metadata: toJson({
          topic: item.topic,
          mockId: item.id,
        }),
      },
      update: {
        studyPlanId: DEMO_STUDY_PLAN_ID,
        title: item.title,
        durationMinutes: item.duration,
        scheduledAt: parseDateTime(item.scheduledAt),
        completedAt: item.completed ? parseDateTime(item.scheduledAt) : null,
        sortOrder: index,
        metadata: toJson({
          topic: item.topic,
          mockId: item.id,
        }),
        deletedAt: null,
      },
    });

    itemCount += 1;
  }

  return { plan: true, items: itemCount };
}

async function seedMockExams(certificationId: string): Promise<number> {
  let count = 0;

  for (const [index, exam] of mockMockExams.entries()) {
    const mockExam = await prisma.mockExam.upsert({
      where: {
        certificationId_slug: {
          certificationId,
          slug: exam.id,
        },
      },
      create: {
        id: demoUuid(`mock-exam:${exam.id}`),
        certificationId,
        slug: exam.id,
        mode: mapMockExamMode(exam.difficulty),
        status: ContentStatus.PUBLISHED,
        visibility: Visibility.PUBLIC,
        questionCount: exam.questions,
        durationMinutes: exam.duration,
        sortOrder: index,
        metadata: toJson({
          bestScore: exam.bestScore,
          attempts: exam.attempts,
          mockId: exam.id,
        }),
      },
      update: {
        mode: mapMockExamMode(exam.difficulty),
        status: ContentStatus.PUBLISHED,
        questionCount: exam.questions,
        durationMinutes: exam.duration,
        sortOrder: index,
        metadata: toJson({
          bestScore: exam.bestScore,
          attempts: exam.attempts,
          mockId: exam.id,
        }),
        deletedAt: null,
      },
    });

    await prisma.mockExamTranslation.upsert({
      where: {
        mockExamId_locale: {
          mockExamId: mockExam.id,
          locale: Language.EN,
        },
      },
      create: {
        mockExamId: mockExam.id,
        locale: Language.EN,
        title: exam.title,
      },
      update: {
        title: exam.title,
      },
    });

    count += 1;
  }

  return count;
}

async function seedDailyActivities(): Promise<number> {
  const streakDays = dashboardStats.studyStreak;
  const endDate = parseDate("2026-07-26");

  for (let dayOffset = streakDays - 1; dayOffset >= 0; dayOffset -= 1) {
    const activityDate = new Date(endDate);
    activityDate.setUTCDate(endDate.getUTCDate() - dayOffset);

    const streakDay = streakDays - dayOffset;
    const studyMinutes = 30 + (streakDay % 5) * 12;
    const practiceMinutes = 15 + (streakDay % 3) * 10;

    await prisma.dailyActivity.upsert({
      where: {
        userId_activityDate: {
          userId: DEFAULT_USER_ID,
          activityDate,
        },
      },
      create: {
        userId: DEFAULT_USER_ID,
        activityDate,
        studyMinutes,
        practiceMinutes,
        questionsAnswered: 20 + streakDay * 3,
        questionsCorrect: 14 + streakDay * 2,
        mockExamsCompleted: streakDay === streakDays ? 1 : 0,
        flashcardsReviewed: 10 + streakDay,
        xpEarned: 25 + streakDay * 5,
        streakDay,
      },
      update: {
        studyMinutes,
        practiceMinutes,
        questionsAnswered: 20 + streakDay * 3,
        questionsCorrect: 14 + streakDay * 2,
        mockExamsCompleted: streakDay === streakDays ? 1 : 0,
        flashcardsReviewed: 10 + streakDay,
        xpEarned: 25 + streakDay * 5,
        streakDay,
      },
    });
  }

  return streakDays;
}

async function seedReadinessScore(certificationId: string): Promise<number> {
  await prisma.readinessScore.upsert({
    where: { id: DEMO_READINESS_SCORE_ID },
    create: {
      id: DEMO_READINESS_SCORE_ID,
      userId: DEFAULT_USER_ID,
      certificationId,
      score: dashboardStats.readinessScore,
      trend: dashboardStats.readinessTrend,
      calculatedAt: parseDateTime("2026-07-26T08:00:00"),
      metadata: toJson({ source: "demo-seed" }),
    },
    update: {
      certificationId,
      score: dashboardStats.readinessScore,
      trend: dashboardStats.readinessTrend,
      calculatedAt: parseDateTime("2026-07-26T08:00:00"),
    },
  });

  return 1;
}

async function seedStudySessions(certificationId: string): Promise<number> {
  let count = 0;

  const adaptiveMockExam = await prisma.mockExam.findUnique({
    where: {
      certificationId_slug: {
        certificationId,
        slug: "mock-3",
      },
    },
    select: { id: true },
  });

  for (const activity of recentActivity) {
    const sessionId = demoUuid(`study-session:${activity.id}`);
    const startedAt = parseDateTime(activity.timestamp);
    const mockExamLink =
      activity.type === "mock_exam" ? adaptiveMockExam?.id : undefined;

    await prisma.studySession.upsert({
      where: { id: sessionId },
      create: {
        id: sessionId,
        userId: DEFAULT_USER_ID,
        type: mapActivityType(activity.type),
        mockExamId: mockExamLink,
        score: activity.score,
        durationMinutes:
          activity.type === "mock_exam" ? 180 : activity.type === "flashcard" ? 20 : 45,
        startedAt,
        completedAt: startedAt,
        metadata: toJson({
          title: activity.title,
          description: activity.description,
          mockId: activity.id,
        }),
      },
      update: {
        type: mapActivityType(activity.type),
        mockExamId: mockExamLink,
        score: activity.score,
        durationMinutes:
          activity.type === "mock_exam" ? 180 : activity.type === "flashcard" ? 20 : 45,
        startedAt,
        completedAt: startedAt,
        metadata: toJson({
          title: activity.title,
          description: activity.description,
          mockId: activity.id,
        }),
        deletedAt: null,
      },
    });

    count += 1;
  }

  return count;
}

async function seedXPHistory(): Promise<number> {
  const entries: Array<{
    id: string;
    amount: number;
    balance: number;
    source: string;
    description: string;
    createdAt: string;
  }> = [
    {
      id: demoUuid("xp:entry-1"),
      amount: 50,
      balance: 50,
      source: "practice",
      description: "Completed Working Capital drill",
      createdAt: "2026-07-24T19:30:00",
    },
    {
      id: demoUuid("xp:entry-2"),
      amount: 30,
      balance: 80,
      source: "flashcard",
      description: "Reviewed ethics flashcards",
      createdAt: "2026-07-24T08:00:00",
    },
    {
      id: demoUuid("xp:entry-3"),
      amount: 100,
      balance: 180,
      source: "achievement",
      description: "Unlocked Century Club achievement",
      createdAt: "2026-07-01T12:00:00",
    },
    {
      id: demoUuid("xp:entry-4"),
      amount: 75,
      balance: 255,
      source: "mock_exam",
      description: "Completed CFM Mock Exam #8",
      createdAt: "2026-07-25T09:00:00",
    },
    {
      id: demoUuid("xp:entry-5"),
      amount: 25,
      balance: 280,
      source: "streak",
      description: "14-day study streak bonus",
      createdAt: "2026-07-26T08:30:00",
    },
  ];

  for (const entry of entries) {
    await prisma.xPHistory.upsert({
      where: { id: entry.id },
      create: {
        id: entry.id,
        userId: DEFAULT_USER_ID,
        amount: entry.amount,
        balance: entry.balance,
        source: entry.source,
        description: entry.description,
        createdAt: parseDateTime(entry.createdAt),
      },
      update: {
        amount: entry.amount,
        balance: entry.balance,
        source: entry.source,
        description: entry.description,
        createdAt: parseDateTime(entry.createdAt),
      },
    });
  }

  return entries.length;
}

async function main(): Promise<void> {
  console.log("Seeding ExamPilot demo data...\n");

  const summary: SeedSummary = {
    permissions: 0,
    roles: 0,
    billingPlans: 0,
    user: false,
    profile: false,
    certification: false,
    enrollment: false,
    topics: 0,
    progressRecords: 0,
    flashcardDeck: false,
    flashcards: 0,
    achievements: 0,
    userAchievements: 0,
    studyPlan: false,
    studyPlanItems: 0,
    mockExams: 0,
    dailyActivities: 0,
    readinessScores: 0,
    studySessions: 0,
    xpHistoryEntries: 0,
  };

  const rbac = await seedRbac();
  summary.permissions = rbac.permissions;
  summary.roles = rbac.roles;
  console.log(`✓ RBAC: ${summary.permissions} permissions, ${summary.roles} system roles`);

  summary.billingPlans = await seedBillingPlans();
  console.log(`✓ Billing: ${summary.billingPlans} plan(s) in catalog`);

  await seedDemoUser();
  summary.user = true;
  console.log(`✓ Demo user: ${DEMO_USER_EMAIL} (${DEFAULT_USER_ID})`);

  const certificationId = await seedCertification();
  summary.certification = true;
  console.log("✓ CFM certification (slug: cfm) with EN translation");

  await seedProfile(certificationId);
  summary.profile = true;
  console.log("✓ Profile linked to demo user");

  await seedEnrollment(certificationId);
  summary.enrollment = true;
  console.log("✓ Certification enrollment for demo user");

  const topicSeed = await seedTopics();
  summary.topics = topicSeed.topics;
  summary.progressRecords = topicSeed.progressRecords;
  console.log(`✓ Topics: ${summary.topics} topics with ${summary.progressRecords} progress records`);

  const flashcardSeed = await seedFlashcards();
  summary.flashcardDeck = flashcardSeed.deck;
  summary.flashcards = flashcardSeed.cards;
  console.log(`✓ Flashcards: 1 deck, ${summary.flashcards} cards`);

  const achievementSeed = await seedAchievements(certificationId);
  summary.achievements = achievementSeed.achievements;
  summary.userAchievements = achievementSeed.userAchievements;
  console.log(
    `✓ Achievements: ${summary.achievements} definitions, ${summary.userAchievements} user records`
  );

  const studyPlanSeed = await seedStudyPlan(certificationId);
  summary.studyPlan = studyPlanSeed.plan;
  summary.studyPlanItems = studyPlanSeed.items;
  console.log(`✓ Study plan: 1 active plan, ${summary.studyPlanItems} upcoming items`);

  summary.mockExams = await seedMockExams(certificationId);
  console.log(`✓ Mock exams: ${summary.mockExams} exams`);

  summary.dailyActivities = await seedDailyActivities();
  console.log(`✓ Daily activity: ${summary.dailyActivities} consecutive days (streak)`);

  summary.readinessScores = await seedReadinessScore(certificationId);
  console.log(
    `✓ Readiness score: ${dashboardStats.readinessScore}% (trend ${dashboardStats.readinessTrend >= 0 ? "+" : ""}${dashboardStats.readinessTrend})`
  );

  summary.studySessions = await seedStudySessions(certificationId);
  console.log(`✓ Study sessions: ${summary.studySessions} recent activity records`);

  summary.xpHistoryEntries = await seedXPHistory();
  console.log(`✓ XP history: ${summary.xpHistoryEntries} sample entries`);

  console.log("\nSeed complete.");
  console.log("\nSummary:");
  console.log(`  Login: ${DEMO_USER_EMAIL} / ${DEMO_PASSWORD}`);
  console.log(JSON.stringify(summary, null, 2));
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
