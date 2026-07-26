/**
 * CFM mock/seed data for development and prototyping.
 * Replace with API-backed repositories in production; services layer abstracts this swap.
 */

import type {
  Achievement,
  Activity,
  AnalyticsData,
  DashboardStats,
  Flashcard,
  MockExam,
  Mistake,
  StudyModule,
  StudyPlanItem,
  Topic,
  UserProfile,
} from "@/types";

export const userProfile: UserProfile = {
  name: "Alex Morgan",
  email: "alex.morgan@email.com",
  certification: "Certified Financial Manager (CFM)",
  examDate: "2026-09-15",
  avatarInitials: "AM",
  memberSince: "2026-01-12",
};

export const dashboardStats: DashboardStats = {
  readinessScore: 72,
  readinessTrend: +5,
  studyStreak: 14,
  longestStreak: 21,
  totalStudyHours: 86,
  questionsAnswered: 1247,
  mockExamsCompleted: 8,
  overallProgress: 68,
  weeklyGoalHours: 12,
  weeklyCompletedHours: 9.5,
};

export const cfmDomains = [
  "Financial Planning & Analysis",
  "Cost Management & Strategy",
  "Decision Analysis",
  "Professional Ethics",
  "Corporate Finance",
  "Risk Management",
  "Performance Management",
  "Internal Controls",
];

export const topics: Topic[] = [
  {
    id: "fp-1",
    name: "Budgeting & Forecasting",
    domain: "Financial Planning & Analysis",
    mastery: 88,
    questionsAnswered: 156,
    totalQuestions: 180,
  },
  {
    id: "fp-2",
    name: "Variance Analysis",
    domain: "Financial Planning & Analysis",
    mastery: 82,
    questionsAnswered: 134,
    totalQuestions: 160,
  },
  {
    id: "cm-1",
    name: "Activity-Based Costing",
    domain: "Cost Management & Strategy",
    mastery: 79,
    questionsAnswered: 98,
    totalQuestions: 140,
  },
  {
    id: "cm-2",
    name: "Target Costing",
    domain: "Cost Management & Strategy",
    mastery: 71,
    questionsAnswered: 87,
    totalQuestions: 130,
  },
  {
    id: "da-1",
    name: "Capital Budgeting",
    domain: "Decision Analysis",
    mastery: 65,
    questionsAnswered: 112,
    totalQuestions: 175,
  },
  {
    id: "da-2",
    name: "Sensitivity Analysis",
    domain: "Decision Analysis",
    mastery: 58,
    questionsAnswered: 76,
    totalQuestions: 145,
  },
  {
    id: "pe-1",
    name: "IMA Code of Ethics",
    domain: "Professional Ethics",
    mastery: 91,
    questionsAnswered: 89,
    totalQuestions: 95,
  },
  {
    id: "cf-1",
    name: "Working Capital Management",
    domain: "Corporate Finance",
    mastery: 52,
    questionsAnswered: 94,
    totalQuestions: 165,
  },
  {
    id: "cf-2",
    name: "Capital Structure",
    domain: "Corporate Finance",
    mastery: 48,
    questionsAnswered: 68,
    totalQuestions: 150,
  },
  {
    id: "rm-1",
    name: "Enterprise Risk Framework",
    domain: "Risk Management",
    mastery: 44,
    questionsAnswered: 62,
    totalQuestions: 140,
  },
  {
    id: "pm-1",
    name: "Balanced Scorecard",
    domain: "Performance Management",
    mastery: 76,
    questionsAnswered: 102,
    totalQuestions: 130,
  },
  {
    id: "ic-1",
    name: "COSO Internal Control",
    domain: "Internal Controls",
    mastery: 41,
    questionsAnswered: 55,
    totalQuestions: 135,
  },
];

export const weakTopics = [...topics]
  .sort((a, b) => a.mastery - b.mastery)
  .slice(0, 5);

export const strongTopics = [...topics]
  .sort((a, b) => b.mastery - a.mastery)
  .slice(0, 5);

export const recentActivity: Activity[] = [
  {
    id: "act-1",
    type: "mock_exam",
    title: "CFM Mock Exam #8",
    description: "Completed full-length simulation",
    score: 74,
    timestamp: "2026-07-25T08:30:00",
  },
  {
    id: "act-2",
    type: "practice",
    title: "Working Capital Drill",
    description: "25 questions on liquidity ratios",
    score: 68,
    timestamp: "2026-07-24T19:15:00",
  },
  {
    id: "act-3",
    type: "flashcard",
    title: "Ethics Flashcard Session",
    description: "Reviewed 40 cards",
    timestamp: "2026-07-24T07:45:00",
  },
  {
    id: "act-4",
    type: "study",
    title: "COSO Framework Deep Dive",
    description: "Completed module 3 of 5",
    timestamp: "2026-07-23T20:00:00",
  },
  {
    id: "act-5",
    type: "review",
    title: "Mistake Bank Review",
    description: "Revisited 12 missed questions",
    score: 83,
    timestamp: "2026-07-23T12:30:00",
  },
];

export const upcomingStudyPlan: StudyPlanItem[] = [
  {
    id: "plan-1",
    title: "Internal Controls Module",
    topic: "COSO Internal Control",
    duration: 45,
    scheduledAt: "2026-07-25T14:00:00",
    completed: false,
  },
  {
    id: "plan-2",
    title: "Capital Structure Practice",
    topic: "Corporate Finance",
    duration: 30,
    scheduledAt: "2026-07-25T17:00:00",
    completed: false,
  },
  {
    id: "plan-3",
    title: "Risk Framework Flashcards",
    topic: "Enterprise Risk Framework",
    duration: 20,
    scheduledAt: "2026-07-26T09:00:00",
    completed: false,
  },
  {
    id: "plan-4",
    title: "Mock Exam #9",
    topic: "Full CFM Simulation",
    duration: 180,
    scheduledAt: "2026-07-27T10:00:00",
    completed: false,
  },
];

export const achievements: Achievement[] = [
  {
    id: "ach-1",
    title: "First Steps",
    description: "Complete your first practice session",
    icon: "🎯",
    unlocked: true,
    unlockedAt: "2026-01-15",
  },
  {
    id: "ach-2",
    title: "Week Warrior",
    description: "Maintain a 7-day study streak",
    icon: "🔥",
    unlocked: true,
    unlockedAt: "2026-02-03",
  },
  {
    id: "ach-3",
    title: "Mock Master",
    description: "Complete 5 mock exams",
    icon: "📝",
    unlocked: true,
    unlockedAt: "2026-05-20",
  },
  {
    id: "ach-4",
    title: "Ethics Expert",
    description: "Score 90%+ on Professional Ethics",
    icon: "⚖️",
    unlocked: true,
    unlockedAt: "2026-04-10",
  },
  {
    id: "ach-5",
    title: "Century Club",
    description: "Answer 1,000+ questions",
    icon: "💯",
    unlocked: true,
    unlockedAt: "2026-07-01",
  },
  {
    id: "ach-6",
    title: "Exam Ready",
    description: "Reach 85% readiness score",
    icon: "🏆",
    unlocked: false,
    progress: 72,
  },
  {
    id: "ach-7",
    title: "Flawless Week",
    description: "Study every day for 30 days",
    icon: "⭐",
    unlocked: false,
    progress: 47,
  },
  {
    id: "ach-8",
    title: "Domain Dominator",
    description: "Master all 8 CFM domains",
    icon: "👑",
    unlocked: false,
    progress: 38,
  },
];

export const flashcards: Flashcard[] = [
  {
    id: "fc-1",
    front: "What are the five components of COSO Internal Control?",
    back: "Control Environment, Risk Assessment, Control Activities, Information & Communication, Monitoring Activities",
    topic: "Internal Controls",
    difficulty: "medium",
    lastReviewed: "2026-07-24",
  },
  {
    id: "fc-2",
    front: "Define Working Capital",
    back: "Current Assets minus Current Liabilities — measures short-term liquidity and operational efficiency",
    topic: "Corporate Finance",
    difficulty: "easy",
    lastReviewed: "2026-07-23",
  },
  {
    id: "fc-3",
    front: "What is the IMA's conflict resolution hierarchy?",
    back: "1) Follow org policies 2) Discuss with supervisor 3) Contact next level 4) Consult IMA Ethics Counselor",
    topic: "Professional Ethics",
    difficulty: "hard",
    lastReviewed: "2026-07-25",
  },
  {
    id: "fc-4",
    front: "NPV Decision Rule",
    back: "Accept projects with NPV > 0; reject projects with NPV < 0. NPV = sum of discounted cash flows minus initial investment",
    topic: "Decision Analysis",
    difficulty: "medium",
  },
  {
    id: "fc-5",
    front: "Four Perspectives of Balanced Scorecard",
    back: "Financial, Customer, Internal Business Processes, Learning & Growth",
    topic: "Performance Management",
    difficulty: "easy",
    lastReviewed: "2026-07-22",
  },
];

export const mistakes: Mistake[] = [
  {
    id: "mis-1",
    question:
      "A company has current ratio of 2.5 and quick ratio of 0.8. What does this indicate?",
    yourAnswer: "Strong overall liquidity position",
    correctAnswer:
      "High inventory levels relative to current liabilities — potential liquidity risk despite strong current ratio",
    topic: "Working Capital Management",
    explanation:
      "A large gap between current and quick ratios suggests inventory is inflating the current ratio. Quick ratio below 1.0 indicates potential difficulty meeting short-term obligations without selling inventory.",
    date: "2026-07-24",
  },
  {
    id: "mis-2",
    question: "Which COSO component sets the tone at the top?",
    yourAnswer: "Monitoring Activities",
    correctAnswer: "Control Environment",
    topic: "COSO Internal Control",
    explanation:
      "The Control Environment establishes the organization's ethical values, governance structure, and 'tone at the top' that influences all other internal control components.",
    date: "2026-07-23",
  },
  {
    id: "mis-3",
    question: "In target costing, the allowable cost is calculated as:",
    yourAnswer: "Standard cost plus desired profit margin",
    correctAnswer: "Target selling price minus desired profit margin",
    topic: "Target Costing",
    explanation:
      "Target costing works backwards: start with market-driven target price, subtract desired profit to get allowable cost, then engineer the product to meet that cost.",
    date: "2026-07-22",
  },
];

export const mockExams: MockExam[] = [
  {
    id: "mock-1",
    title: "CFM Full Simulation #1",
    questions: 150,
    duration: 180,
    difficulty: "standard",
    bestScore: 71,
    attempts: 2,
  },
  {
    id: "mock-2",
    title: "CFM Full Simulation #2",
    questions: 150,
    duration: 180,
    difficulty: "challenging",
    bestScore: 68,
    attempts: 1,
  },
  {
    id: "mock-3",
    title: "CFM Adaptive Exam",
    questions: 120,
    duration: 150,
    difficulty: "adaptive",
    bestScore: 74,
    attempts: 3,
  },
  {
    id: "mock-4",
    title: "CFM Domain Focus: Corporate Finance",
    questions: 60,
    duration: 75,
    difficulty: "standard",
    attempts: 0,
  },
];

export const studyModules: StudyModule[] = [
  {
    id: "mod-1",
    title: "Financial Planning Fundamentals",
    domain: "Financial Planning & Analysis",
    lessons: 12,
    completedLessons: 10,
    duration: "4h 30m",
  },
  {
    id: "mod-2",
    title: "Cost Accounting Methods",
    domain: "Cost Management & Strategy",
    lessons: 15,
    completedLessons: 11,
    duration: "5h 15m",
  },
  {
    id: "mod-3",
    title: "Capital Investment Decisions",
    domain: "Decision Analysis",
    lessons: 10,
    completedLessons: 6,
    duration: "3h 45m",
  },
  {
    id: "mod-4",
    title: "IMA Ethics & Standards",
    domain: "Professional Ethics",
    lessons: 8,
    completedLessons: 8,
    duration: "2h 00m",
  },
  {
    id: "mod-5",
    title: "Corporate Finance Essentials",
    domain: "Corporate Finance",
    lessons: 14,
    completedLessons: 5,
    duration: "5h 00m",
  },
  {
    id: "mod-6",
    title: "Enterprise Risk Management",
    domain: "Risk Management",
    lessons: 11,
    completedLessons: 3,
    duration: "4h 00m",
  },
];

export const analyticsData: AnalyticsData = {
  weeklyScores: [
    { week: "W1", score: 58 },
    { week: "W2", score: 62 },
    { week: "W3", score: 65 },
    { week: "W4", score: 63 },
    { week: "W5", score: 68 },
    { week: "W6", score: 71 },
    { week: "W7", score: 69 },
    { week: "W8", score: 74 },
  ],
  domainMastery: cfmDomains.map((domain) => ({
    domain,
    mastery: Math.round(
      topics
        .filter((t) => t.domain === domain)
        .reduce((sum, t) => sum + t.mastery, 0) /
        Math.max(topics.filter((t) => t.domain === domain).length, 1)
    ),
  })),
  studyTimeByDay: [
    { day: "Mon", hours: 1.5 },
    { day: "Tue", hours: 2.0 },
    { day: "Wed", hours: 0.5 },
    { day: "Thu", hours: 2.5 },
    { day: "Fri", hours: 1.0 },
    { day: "Sat", hours: 3.0 },
    { day: "Sun", hours: 2.0 },
  ],
};
