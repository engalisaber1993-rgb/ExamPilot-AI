/**
 * Study Planner Engine — generates daily, weekly, and monthly study plans.
 */

import type {
  BrainConfig,
  CertificationContent,
  DailyPlan,
  MonthlyPlan,
  PlannerInput,
  PlannerOutput,
  ProgressAnalysis,
  StudentProfile,
  WeeklyPlan,
} from "@/types/ai-brain";
import {
  generateDailyPlan,
  generateMonthlyPlan,
  generateStudyPlan,
  generateWeeklyPlan,
} from "../models/planner.model";

export const studyPlannerEngine = {
  generatePlan(
    input: PlannerInput,
    profile: StudentProfile,
    analysis: ProgressAnalysis,
    content: CertificationContent,
    config: BrainConfig
  ): PlannerOutput {
    return generateStudyPlan(input, {
      profile,
      analysis,
      content,
      config,
    });
  },

  generateDaily(
    profile: StudentProfile,
    analysis: ProgressAnalysis,
    content: CertificationContent,
    config: BrainConfig,
    date?: Date
  ): DailyPlan {
    const input: PlannerInput = {
      certificationId: profile.targetCertificationId,
      examDate: profile.targetExamDate,
      dailyAvailableMinutes: profile.dailyAvailableMinutes,
      weeklyGoalHours: profile.weeklyGoalHours,
      granularity: "daily",
    };

    return generateDailyPlan(date ?? new Date(), input, {
      profile,
      analysis,
      content,
      config,
    });
  },

  generateWeekly(
    profile: StudentProfile,
    analysis: ProgressAnalysis,
    content: CertificationContent,
    config: BrainConfig,
    date?: Date
  ): WeeklyPlan {
    const input: PlannerInput = {
      certificationId: profile.targetCertificationId,
      examDate: profile.targetExamDate,
      dailyAvailableMinutes: profile.dailyAvailableMinutes,
      weeklyGoalHours: profile.weeklyGoalHours,
      granularity: "weekly",
    };

    return generateWeeklyPlan(date ?? new Date(), input, {
      profile,
      analysis,
      content,
      config,
    });
  },

  generateMonthly(
    profile: StudentProfile,
    analysis: ProgressAnalysis,
    content: CertificationContent,
    config: BrainConfig,
    date?: Date
  ): MonthlyPlan {
    const input: PlannerInput = {
      certificationId: profile.targetCertificationId,
      examDate: profile.targetExamDate,
      dailyAvailableMinutes: profile.dailyAvailableMinutes,
      weeklyGoalHours: profile.weeklyGoalHours,
      granularity: "monthly",
    };

    return generateMonthlyPlan(date ?? new Date(), input, {
      profile,
      analysis,
      content,
      config,
    });
  },
} as const;
