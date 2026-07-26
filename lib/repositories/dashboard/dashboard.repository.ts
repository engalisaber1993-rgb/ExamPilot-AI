/**
 * CFM demo dashboard — Prisma-backed data access layer.
 * Mirrors cfmService method signatures with database-backed queries.
 */

import {
  DifficultyLevel,
  Language,
  MockExamMode,
  PlatformModule,
  ProgressEntityType,
  StudySessionType,
} from "@/lib/generated/prisma";
import { prisma } from "@/lib/db/prisma";
import type {
  Achievement,
  Activity,
  ActivityType,
  AnalyticsData,
  DashboardStats,
  Flashcard,
  FlashcardDifficulty,
  MockExam,
  MockExamDifficulty,
  Mistake,
  StudyModule,
  StudyPlanItem,
  Topic,
  UserProfile,
} from "@/types";
import type { Domain as CertificationDomain } from "@/types/certification-management";

import { parsePayload } from "../base/utils";

import { DEFAULT_USER_ID, DEMO_USER_EMAIL } from "@/lib/constants/demo-user";
import { auth } from "@/lib/auth";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

type ResolvedUser = {
  id: string;
  name: string | null;
  email: string;
  profile: {
    avatarInitials: string | null;
    examDate: Date | null;
    memberSince: Date;
    certificationId: string | null;
    certification: {
      translations: Array<{ locale: Language; name: string }>;
    } | null;
  } | null;
};

type TopicProgressRow = {
  topicId: string;
  name: string;
  domain: string;
  mastery: number;
  questionsAnswered: number;
  totalQuestions: number;
};

function readMetadataString(metadata: unknown, key: string): string | undefined {
  if (!metadata || typeof metadata !== "object") return undefined;
  const value = (metadata as Record<string, unknown>)[key];
  return typeof value === "string" ? value : undefined;
}

function resolveDomainName(
  metadata: unknown,
  domainMap: Map<string, string>,
  domainId?: string
): string {
  const fromMetadata =
    readMetadataString(metadata, "domain") ??
    readMetadataString(metadata, "domainName") ??
    (domainId ? domainMap.get(domainId) : undefined);
  return fromMetadata ?? "General";
}

function initialsFromName(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[1]![0] ?? ""}`.toUpperCase();
}

function formatIsoDate(value: Date | null | undefined): string {
  if (!value) return new Date().toISOString().slice(0, 10);
  return value.toISOString().slice(0, 10);
}

function formatDateTime(value: Date): string {
  return value.toISOString().replace(/\.\d{3}Z$/, "");
}

function mapDifficulty(level: DifficultyLevel): FlashcardDifficulty {
  if (level === DifficultyLevel.EASY || level === DifficultyLevel.VERY_EASY) return "easy";
  if (level === DifficultyLevel.HARD || level === DifficultyLevel.VERY_HARD || level === DifficultyLevel.EXPERT) {
    return "hard";
  }
  return "medium";
}

function mapMockExamDifficulty(mode: MockExamMode): MockExamDifficulty {
  if (mode === MockExamMode.ADAPTIVE) return "adaptive";
  if (mode === MockExamMode.CHALLENGING) return "challenging";
  return "standard";
}

function mapStudySessionType(type: StudySessionType): ActivityType {
  switch (type) {
    case StudySessionType.MOCK_EXAM:
      return "mock_exam";
    case StudySessionType.FLASHCARD:
      return "flashcard";
    case StudySessionType.PRACTICE:
      return "practice";
    case StudySessionType.REVIEW:
      return "review";
    default:
      return "study";
  }
}

function localizedDomainName(domain: CertificationDomain): string {
  return domain.name.translations[domain.name.defaultLocale] ?? domain.code;
}

async function loadCertificationDomainMap(): Promise<Map<string, string>> {
  const rows = await prisma.platformEntity.findMany({
    where: {
      module: PlatformModule.CERTIFICATION_MGMT,
      entityType: "domain",
      deletedAt: null,
    },
  });

  const map = new Map<string, string>();
  for (const row of rows) {
    const domain = parsePayload<CertificationDomain>(row.payload);
    map.set(domain.id, localizedDomainName(domain));
  }
  return map;
}

async function resolveDemoUser(): Promise<ResolvedUser | null> {
  try {
    const session = await auth();
    if (session?.user?.id) {
      const user = await prisma.user.findFirst({
        where: { id: session.user.id, deletedAt: null },
        select: {
          id: true,
          name: true,
          email: true,
          profile: {
            select: {
              avatarInitials: true,
              examDate: true,
              memberSince: true,
              certificationId: true,
              certification: {
                select: {
                  translations: {
                    where: { locale: Language.EN },
                    select: { locale: true, name: true },
                  },
                },
              },
            },
          },
        },
      });
      if (user) return user;
    }
  } catch {
    // auth() unavailable during static generation — fall through to demo user
  }

  return prisma.user.findFirst({
    where: {
      deletedAt: null,
      OR: [{ email: DEMO_USER_EMAIL }, { id: DEFAULT_USER_ID }],
    },
    select: {
      id: true,
      name: true,
      email: true,
      profile: {
        select: {
          avatarInitials: true,
          examDate: true,
          memberSince: true,
          certificationId: true,
          certification: {
            select: {
              translations: {
                where: { locale: Language.EN },
                select: { locale: true, name: true },
              },
            },
          },
        },
      },
    },
  });
}

async function resolveUserId(): Promise<string | null> {
  const user = await resolveDemoUser();
  return user?.id ?? null;
}

async function loadTopicProgressRows(userId: string): Promise<TopicProgressRow[]> {
  const domainMap = await loadCertificationDomainMap();

  const [progressRows, topics] = await Promise.all([
    prisma.progress.findMany({
      where: {
        userId,
        entityType: ProgressEntityType.TOPIC,
        deletedAt: null,
      },
    }),
    prisma.topic.findMany({
      where: { deletedAt: null },
      include: {
        translations: {
          where: { locale: Language.EN },
          take: 1,
        },
        _count: {
          select: { questions: { where: { deletedAt: null } } },
        },
      },
    }),
  ]);

  const progressByTopicId = new Map(progressRows.map((row) => [row.entityId, row]));
  const rows: TopicProgressRow[] = [];

  for (const topic of topics) {
    const progress = progressByTopicId.get(topic.id);
    const metadata = progress?.metadata ?? topic.metadata;
    const domainId = readMetadataString(metadata, "domainId");
    rows.push({
      topicId: topic.id,
      name: topic.translations[0]?.name ?? topic.slug,
      domain: resolveDomainName(metadata, domainMap, domainId),
      mastery: progress?.mastery ?? 0,
      questionsAnswered: progress?.questionsAnswered ?? 0,
      totalQuestions: Math.max(topic._count.questions, progress?.questionsAnswered ?? 0),
    });
  }

  if (rows.length > 0) {
    return rows.sort((a, b) => a.domain.localeCompare(b.domain) || a.name.localeCompare(b.name));
  }

  const certificationTopics = await prisma.platformEntity.findMany({
    where: {
      module: PlatformModule.CERTIFICATION_MGMT,
      entityType: "topic",
      deletedAt: null,
    },
  });

  return certificationTopics.map((row) => {
    const entity = parsePayload<{
      id: string;
      domainId: string;
      name: { defaultLocale: string; translations: Record<string, string> };
      metadata?: Record<string, unknown>;
    }>(row.payload);
    return {
      topicId: entity.id,
      name:
        entity.name.translations[entity.name.defaultLocale as keyof typeof entity.name.translations] ??
        entity.id,
      domain: resolveDomainName(entity.metadata, domainMap, entity.domainId),
      mastery: 0,
      questionsAnswered: 0,
      totalQuestions: 0,
    };
  });
}

function mapTopicRow(row: TopicProgressRow): Topic {
  return {
    id: row.topicId,
    name: row.name,
    domain: row.domain,
    mastery: row.mastery,
    questionsAnswered: row.questionsAnswered,
    totalQuestions: row.totalQuestions,
  };
}

function computeStudyStreak(activityDates: Date[]): { current: number; longest: number } {
  if (activityDates.length === 0) return { current: 0, longest: 0 };

  const uniqueDays = [...new Set(activityDates.map((d) => d.toISOString().slice(0, 10)))].sort();
  let longest = 1;
  let current = 1;

  for (let i = 1; i < uniqueDays.length; i += 1) {
    const prev = new Date(`${uniqueDays[i - 1]}T00:00:00.000Z`);
    const curr = new Date(`${uniqueDays[i]}T00:00:00.000Z`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86_400_000);
    if (diffDays === 1) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }

  const today = new Date().toISOString().slice(0, 10);
  const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
  const lastDay = uniqueDays[uniqueDays.length - 1];
  const streakCurrent =
    lastDay === today || lastDay === yesterday
      ? (() => {
          let streak = 1;
          for (let i = uniqueDays.length - 2; i >= 0; i -= 1) {
            const prev = new Date(`${uniqueDays[i]}T00:00:00.000Z`);
            const next = new Date(`${uniqueDays[i + 1]}T00:00:00.000Z`);
            if (Math.round((next.getTime() - prev.getTime()) / 86_400_000) === 1) {
              streak += 1;
            } else {
              break;
            }
          }
          return streak;
        })()
      : 0;

  return { current: streakCurrent, longest };
}

async function aggregateWeeklyScores(userId: string): Promise<AnalyticsData["weeklyScores"]> {
  const since = new Date();
  since.setDate(since.getDate() - 56);

  const sessions = await prisma.practiceSession.findMany({
    where: {
      userId,
      deletedAt: null,
      completedAt: { gte: since },
      score: { not: null },
    },
    select: { completedAt: true, score: true },
    orderBy: { completedAt: "asc" },
  });

  const buckets = new Map<string, number[]>();
  for (const session of sessions) {
    if (!session.completedAt || session.score == null) continue;
    const weekStart = new Date(session.completedAt);
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const key = weekStart.toISOString().slice(0, 10);
    const bucket = buckets.get(key) ?? [];
    bucket.push(session.score);
    buckets.set(key, bucket);
  }

  const weeklyScores: AnalyticsData["weeklyScores"] = [];
  for (let i = 7; i >= 0; i -= 1) {
    const weekStart = new Date();
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay() - i * 7);
    const key = weekStart.toISOString().slice(0, 10);
    const scores = buckets.get(key) ?? [];
    const avg =
      scores.length > 0
        ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length)
        : 0;
    weeklyScores.push({ week: `W${8 - i}`, score: avg });
  }

  return weeklyScores;
}

export const dashboardRepository = {
  async getUserProfile(): Promise<UserProfile> {
    const user = await resolveDemoUser();
    if (!user) {
      return {
        name: "Alex Morgan",
        email: DEMO_USER_EMAIL,
        certification: "Certified Financial Manager (CFM)",
        examDate: "2026-09-15",
        avatarInitials: "AM",
        memberSince: "2026-01-12",
      };
    }

    const certificationName =
      user.profile?.certification?.translations[0]?.name ??
      "Certified Financial Manager (CFM)";

    return {
      name: user.name ?? "Alex Morgan",
      email: user.email,
      certification: certificationName,
      examDate: formatIsoDate(user.profile?.examDate),
      avatarInitials: user.profile?.avatarInitials ?? initialsFromName(user.name ?? "Alex Morgan"),
      memberSince: formatIsoDate(user.profile?.memberSince ?? undefined),
    };
  },

  async getDashboardStats(): Promise<DashboardStats> {
    const userId = await resolveUserId();
    if (!userId) {
      return {
        readinessScore: 0,
        readinessTrend: 0,
        studyStreak: 0,
        longestStreak: 0,
        totalStudyHours: 0,
        questionsAnswered: 0,
        mockExamsCompleted: 0,
        overallProgress: 0,
        weeklyGoalHours: 12,
        weeklyCompletedHours: 0,
      };
    }

    const weekStart = new Date();
    weekStart.setHours(0, 0, 0, 0);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());

    const [
      readinessRows,
      dailyActivities,
      progressRows,
      practiceAggregate,
      weeklyActivities,
      activePlan,
    ] = await Promise.all([
      prisma.readinessScore.findMany({
        where: { userId },
        orderBy: { calculatedAt: "desc" },
        take: 2,
      }),
      prisma.dailyActivity.findMany({
        where: { userId },
        orderBy: { activityDate: "desc" },
      }),
      prisma.progress.findMany({
        where: { userId, deletedAt: null },
      }),
      prisma.practiceSession.aggregate({
        where: { userId, deletedAt: null },
        _sum: { answeredCount: true, durationSeconds: true },
        _count: { _all: true },
      }),
      prisma.dailyActivity.findMany({
        where: { userId, activityDate: { gte: weekStart } },
      }),
      prisma.studyPlan.findFirst({
        where: { userId, isActive: true, deletedAt: null },
        select: { weeklyGoalHours: true },
      }),
    ]);

    const latestReadiness = readinessRows[0];
    const previousReadiness = readinessRows[1];
    const streak = computeStudyStreak(dailyActivities.map((row) => row.activityDate));
    const totalStudyMinutes = dailyActivities.reduce(
      (sum, row) => sum + row.studyMinutes + row.practiceMinutes,
      0
    );
    const weeklyCompletedMinutes = weeklyActivities.reduce(
      (sum, row) => sum + row.studyMinutes + row.practiceMinutes,
      0
    );
    const mockExamsCompleted = dailyActivities.reduce(
      (sum, row) => sum + row.mockExamsCompleted,
      0
    );
    const overallProgress =
      progressRows.length > 0
        ? Math.round(
            progressRows.reduce((sum, row) => sum + row.completionPct, 0) / progressRows.length
          )
        : latestReadiness?.score ?? 0;

    return {
      readinessScore: latestReadiness?.score ?? 0,
      readinessTrend:
        latestReadiness && previousReadiness
          ? latestReadiness.score - previousReadiness.score
          : latestReadiness?.trend ?? 0,
      studyStreak: streak.current,
      longestStreak: Math.max(streak.longest, ...dailyActivities.map((row) => row.streakDay)),
      totalStudyHours: Math.round((totalStudyMinutes / 60) * 10) / 10,
      questionsAnswered:
        practiceAggregate._sum.answeredCount ??
        dailyActivities.reduce((sum, row) => sum + row.questionsAnswered, 0),
      mockExamsCompleted,
      overallProgress,
      weeklyGoalHours: activePlan?.weeklyGoalHours
        ? Number(activePlan.weeklyGoalHours)
        : 12,
      weeklyCompletedHours: Math.round((weeklyCompletedMinutes / 60) * 10) / 10,
    };
  },

  async getDomains(): Promise<string[]> {
    const domainMap = await loadCertificationDomainMap();
    if (domainMap.size > 0) {
      return [...new Set(domainMap.values())].sort((a, b) => a.localeCompare(b));
    }

    const topicRows = await loadTopicProgressRows((await resolveUserId()) ?? DEFAULT_USER_ID);
    return [...new Set(topicRows.map((row) => row.domain))].sort((a, b) => a.localeCompare(b));
  },

  async getTopics(): Promise<Topic[]> {
    const userId = await resolveUserId();
    if (!userId) return [];
    const rows = await loadTopicProgressRows(userId);
    return rows.map(mapTopicRow);
  },

  async getWeakTopics(): Promise<Topic[]> {
    const topics = await this.getTopics();
    return [...topics].sort((a, b) => a.mastery - b.mastery).slice(0, 5);
  },

  async getStrongTopics(): Promise<Topic[]> {
    const topics = await this.getTopics();
    return [...topics].sort((a, b) => b.mastery - a.mastery).slice(0, 5);
  },

  async getRecentActivity(): Promise<Activity[]> {
    const userId = await resolveUserId();
    if (!userId) return [];

    const [studySessions, practiceSessions] = await Promise.all([
      prisma.studySession.findMany({
        where: { userId, deletedAt: null },
        orderBy: { startedAt: "desc" },
        take: 10,
        include: {
          mockExam: {
            include: {
              translations: { where: { locale: Language.EN }, take: 1 },
            },
          },
        },
      }),
      prisma.practiceSession.findMany({
        where: { userId, deletedAt: null, completedAt: { not: null } },
        orderBy: { completedAt: "desc" },
        take: 10,
        include: {
          mockExam: {
            include: {
              translations: { where: { locale: Language.EN }, take: 1 },
            },
          },
        },
      }),
    ]);

    type ActivityCandidate = Activity & { sortAt: number };

    const studyActivities: ActivityCandidate[] = studySessions.map((session) => ({
      id: session.id,
      type: mapStudySessionType(session.type),
      title:
        session.mockExam?.translations[0]?.title ??
        readMetadataString(session.metadata, "title") ??
        session.type.replace(/_/g, " "),
      description:
        readMetadataString(session.metadata, "description") ??
        `${session.durationMinutes ?? 0} minutes`,
      score: session.score ?? undefined,
      timestamp: formatDateTime(session.completedAt ?? session.startedAt),
      sortAt: (session.completedAt ?? session.startedAt).getTime(),
    }));

    const practiceActivities: ActivityCandidate[] = practiceSessions.map((session) => ({
      id: session.id,
      type: session.mockExamId ? "mock_exam" : "practice",
      title:
        session.mockExam?.translations[0]?.title ??
        readMetadataString(session.metadata, "title") ??
        "Practice Session",
      description:
        readMetadataString(session.metadata, "description") ??
        `${session.answeredCount} questions answered`,
      score: session.score ?? undefined,
      timestamp: formatDateTime(session.completedAt ?? session.startedAt),
      sortAt: (session.completedAt ?? session.startedAt).getTime(),
    }));

    return [...studyActivities, ...practiceActivities]
      .sort((a, b) => b.sortAt - a.sortAt)
      .slice(0, 10)
      .map(({ sortAt: _sortAt, ...activity }) => activity);
  },

  async getUpcomingStudyPlan(): Promise<StudyPlanItem[]> {
    const userId = await resolveUserId();
    if (!userId) return [];

    const plan = await prisma.studyPlan.findFirst({
      where: { userId, isActive: true, deletedAt: null },
      include: {
        items: {
          where: { deletedAt: null, completedAt: null },
          orderBy: [{ scheduledAt: "asc" }, { sortOrder: "asc" }],
          take: 10,
        },
      },
    });

    if (!plan) return [];

    return plan.items.map((item) => ({
      id: item.id,
      title: item.title,
      topic:
        readMetadataString(item.metadata, "topic") ??
        readMetadataString(item.metadata, "topicName") ??
        item.resourceType ??
        "Study",
      duration: item.durationMinutes ?? 30,
      scheduledAt: item.scheduledAt ? formatDateTime(item.scheduledAt) : formatDateTime(new Date()),
      completed: item.completedAt != null,
    }));
  },

  async getAchievements(): Promise<Achievement[]> {
    const userId = await resolveUserId();
    if (!userId) return [];

    const rows = await prisma.userAchievement.findMany({
      where: { userId },
      include: {
        achievement: {
          include: {
            translations: { where: { locale: Language.EN }, take: 1 },
          },
        },
      },
      orderBy: [{ unlockedAt: "desc" }, { updatedAt: "desc" }],
    });

    return rows.map((row) => ({
      id: row.achievementId,
      title: row.achievement.translations[0]?.title ?? row.achievement.slug,
      description: row.achievement.translations[0]?.description ?? "",
      icon: row.achievement.icon ?? "🏅",
      unlocked: row.unlockedAt != null,
      unlockedAt: row.unlockedAt ? formatIsoDate(row.unlockedAt) : undefined,
      progress: row.unlockedAt ? undefined : row.progress,
    }));
  },

  async getFlashcards(): Promise<Flashcard[]> {
    const userId = await resolveUserId();
    if (!userId) return [];

    const cards = await prisma.flashcard.findMany({
      where: { deletedAt: null },
      include: {
        translations: { where: { locale: Language.EN }, take: 1 },
        topic: {
          include: {
            translations: { where: { locale: Language.EN }, take: 1 },
          },
        },
        progress: {
          where: { userId },
          take: 1,
        },
      },
      orderBy: { sortOrder: "asc" },
      take: 20,
    });

    const domainMap = await loadCertificationDomainMap();

    return cards.map((card) => ({
      id: card.id,
      front: card.translations[0]?.front ?? "",
      back: card.translations[0]?.back ?? "",
      topic:
        card.topic?.translations[0]?.name ??
        resolveDomainName(card.metadata, domainMap) ??
        "General",
      difficulty: mapDifficulty(card.difficulty),
      lastReviewed: card.progress[0]?.lastReviewedAt
        ? formatIsoDate(card.progress[0].lastReviewedAt)
        : undefined,
    }));
  },

  async getMistakes(): Promise<Mistake[]> {
    const userId = await resolveUserId();
    if (!userId) return [];

    const answers = await prisma.practiceAnswer.findMany({
      where: {
        isCorrect: false,
        practiceSession: { userId, deletedAt: null },
      },
      include: {
        question: {
          include: {
            translations: { where: { locale: Language.EN }, take: 1 },
            choices: {
              include: {
                translations: { where: { locale: Language.EN }, take: 1 },
              },
            },
            explanations: {
              include: {
                translations: { where: { locale: Language.EN }, take: 1 },
              },
              take: 1,
            },
            topic: {
              include: {
                translations: { where: { locale: Language.EN }, take: 1 },
              },
            },
          },
        },
      },
      orderBy: { answeredAt: "desc" },
      take: 20,
    });

    return answers.map((answer) => {
      const selectedTexts = answer.question.choices
        .filter((choice) => answer.selectedChoiceIds.includes(choice.id))
        .map((choice) => choice.translations[0]?.text)
        .filter((text): text is string => Boolean(text));
      const correctTexts = answer.question.choices
        .filter((choice) => choice.isCorrect)
        .map((choice) => choice.translations[0]?.text)
        .filter((text): text is string => Boolean(text));

      return {
        id: answer.id,
        question: answer.question.translations[0]?.stem ?? "Question unavailable",
        yourAnswer: selectedTexts.join(", ") || "No answer recorded",
        correctAnswer: correctTexts.join(", ") || "See explanation",
        topic: answer.question.topic?.translations[0]?.name ?? "General",
        explanation:
          answer.question.explanations[0]?.translations[0]?.content ??
          "Review the related study material.",
        date: formatIsoDate(answer.answeredAt),
      };
    });
  },

  async getMockExams(): Promise<MockExam[]> {
    const userId = await resolveUserId();

    const exams = await prisma.mockExam.findMany({
      where: { deletedAt: null },
      include: {
        translations: { where: { locale: Language.EN }, take: 1 },
      },
      orderBy: { sortOrder: "asc" },
    });

    const sessionStats =
      userId != null
        ? await prisma.practiceSession.groupBy({
            by: ["mockExamId"],
            where: {
              userId,
              deletedAt: null,
              completedAt: { not: null },
              mockExamId: { not: null },
            },
            _count: { _all: true },
            _max: { score: true },
          })
        : [];

    const statsByExamId = new Map(
      sessionStats
        .filter((row): row is typeof row & { mockExamId: string } => row.mockExamId != null)
        .map((row) => [row.mockExamId, { attempts: row._count._all, bestScore: row._max.score }])
    );

    return exams.map((exam) => {
      const stats = statsByExamId.get(exam.id);

      return {
        id: exam.id,
        title: exam.translations[0]?.title ?? exam.slug,
        questions: exam.questionCount,
        duration: exam.durationMinutes ?? 0,
        difficulty: mapMockExamDifficulty(exam.mode),
        bestScore: stats?.bestScore ?? undefined,
        attempts: stats?.attempts ?? 0,
      };
    });
  },

  async getStudyModules(): Promise<StudyModule[]> {
    const userId = await resolveUserId();
    const domainMap = await loadCertificationDomainMap();

    const courses = await prisma.course.findMany({
      where: { deletedAt: null },
      include: {
        translations: { where: { locale: Language.EN }, take: 1 },
        chapters: {
          where: { deletedAt: null },
          include: {
            _count: { select: { lessons: { where: { deletedAt: null } } } },
          },
        },
      },
      orderBy: { sortOrder: "asc" },
    });

    const progressRows =
      userId != null
        ? await prisma.progress.findMany({
            where: {
              userId,
              entityType: { in: [ProgressEntityType.COURSE, ProgressEntityType.LESSON] },
              deletedAt: null,
            },
          })
        : [];

    const progressByEntity = new Map(progressRows.map((row) => [row.entityId, row]));

    return courses.map((course) => {
      const lessonCount = course.chapters.reduce(
        (sum, chapter) => sum + chapter._count.lessons,
        0
      );
      const courseProgress = progressByEntity.get(course.id);
      const completedLessons = course.chapters.reduce((sum, chapter) => {
        const chapterLessonsCompleted = progressRows.filter(
          (row) =>
            row.entityType === ProgressEntityType.LESSON &&
            readMetadataString(row.metadata, "courseId") === course.id &&
            row.completionPct >= 100
        ).length;
        return sum + chapterLessonsCompleted;
      }, courseProgress?.completionPct === 100 ? lessonCount : 0);

      const estimatedHours = course.estimatedHours ? Number(course.estimatedHours) : lessonCount * 0.5;
      const hours = Math.floor(estimatedHours);
      const minutes = Math.round((estimatedHours - hours) * 60);

      return {
        id: course.id,
        title: course.translations[0]?.title ?? course.slug,
        domain:
          readMetadataString(course.metadata, "domain") ??
          resolveDomainName(course.metadata, domainMap),
        lessons: lessonCount,
        completedLessons: Math.min(completedLessons, lessonCount),
        duration: `${hours}h ${minutes.toString().padStart(2, "0")}m`,
      };
    });
  },

  async getAnalytics(): Promise<AnalyticsData> {
    const userId = await resolveUserId();
    const topics = userId ? await this.getTopics() : [];
    const domains = [...new Set(topics.map((topic) => topic.domain))];

    const [weeklyScores, dailyActivities] = await Promise.all([
      userId ? aggregateWeeklyScores(userId) : Promise.resolve([]),
      userId
        ? prisma.dailyActivity.findMany({
            where: {
              userId,
              activityDate: {
                gte: new Date(Date.now() - 6 * 86_400_000),
              },
            },
            orderBy: { activityDate: "asc" },
          })
        : Promise.resolve([]),
    ]);

    const studyTimeByDay = DAY_LABELS.map((day, index) => {
      const targetDate = new Date();
      targetDate.setHours(0, 0, 0, 0);
      targetDate.setDate(targetDate.getDate() - (6 - index));
      const dateKey = targetDate.toISOString().slice(0, 10);
      const row = dailyActivities.find(
        (activity) => activity.activityDate.toISOString().slice(0, 10) === dateKey
      );
      const minutes = row ? row.studyMinutes + row.practiceMinutes : 0;
      return { day, hours: Math.round((minutes / 60) * 10) / 10 };
    });

    const domainMastery = domains.map((domain) => {
      const domainTopics = topics.filter((topic) => topic.domain === domain);
      const mastery =
        domainTopics.length > 0
          ? Math.round(
              domainTopics.reduce((sum, topic) => sum + topic.mastery, 0) / domainTopics.length
            )
          : 0;
      return { domain, mastery };
    });

    return {
      weeklyScores,
      domainMastery,
      studyTimeByDay,
    };
  },
} as const;

export type DashboardRepository = typeof dashboardRepository;
