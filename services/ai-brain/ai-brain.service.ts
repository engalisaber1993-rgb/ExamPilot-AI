/**
 * AI Brain Service — central orchestrator for the intelligence engine.
 *
 * This is NOT a chat service. It powers recommendations, planning,
 * readiness scoring, and progress analysis across the entire platform.
 *
 * Usage:
 *   const brain = aiBrainService.analyze(context);
 *   const recs = aiBrainService.getRecommendations(context);
 *   const plan = aiBrainService.getDailyPlan(context);
 */

import type {
  BrainConfig,
  BrainContext,
  BrainOutput,
  DailyPlan,
  DailyRecommendations,
  MonthlyPlan,
  PlannerInput,
  PlannerOutput,
  ProgressAnalysis,
  ReadinessAssessment,
  StudentProfile,
  StudentProfileUpdate,
  StudyCapacity,
  WeeklyPlan,
} from "@/types/ai-brain";
import { DEFAULT_BRAIN_CONFIG } from "@/types/ai-brain";
import { studentProfileEngine } from "./engines/student-profile.engine";
import { progressAnalyzerEngine } from "./engines/progress-analyzer.engine";
import { recommendationEngine } from "./engines/recommendation.engine";
import { studyPlannerEngine } from "./engines/study-planner.engine";
import { readinessEngine } from "./engines/readiness.engine";
import { aiMemoryEngine } from "./engines/ai-memory.engine";
import { contentEngine } from "./engines/content.engine";
import { buildLegacyBrainContext } from "./adapters/legacy-data.adapter";

export const aiBrainService = {
  /** Run a full intelligence cycle across all engines. */
  analyze(
    context: BrainContext,
    config: BrainConfig = DEFAULT_BRAIN_CONFIG,
    readinessTrend = 0
  ): BrainOutput {
    const progressAnalysis = this.analyzeProgress(context, config);
    const recommendations = this.getRecommendations(context, config);
    const planner = this.generatePlan(context, config, "weekly");
    const readiness = this.assessReadiness(
      context,
      progressAnalysis,
      config,
      readinessTrend
    );

    return {
      profile: context.profile,
      progressAnalysis,
      recommendations,
      planner,
      readiness,
      memory: aiMemoryEngine.exportStore(
        context.profile.id,
        context.profile.targetCertificationId
      ) ?? context.memory,
      generatedAt: new Date().toISOString(),
    };
  },

  /** Analyze from legacy cfmService mock data — convenience for current app. */
  analyzeFromLegacy(
    config: BrainConfig = DEFAULT_BRAIN_CONFIG
  ): BrainOutput {
    const context = buildLegacyBrainContext();
    const stats = context.progress;
    return this.analyze(context, config, 5);
  },

  // ── Student Profile Engine ──────────────────────────────────────────

  getProfile(context: BrainContext): StudentProfile {
    return context.profile;
  },

  updateProfile(
    context: BrainContext,
    updates: StudentProfileUpdate
  ): StudentProfile {
    return studentProfileEngine.updateProfile(context.profile, updates);
  },

  getStudyCapacity(context: BrainContext): StudyCapacity {
    return studentProfileEngine.calculateStudyCapacity(context.profile);
  },

  getDaysUntilExam(context: BrainContext): number {
    return studentProfileEngine.getDaysUntilExam(context.profile);
  },

  // ── Progress Analyzer ─────────────────────────────────────────────────

  analyzeProgress(
    context: BrainContext,
    config: BrainConfig = DEFAULT_BRAIN_CONFIG
  ): ProgressAnalysis {
    return progressAnalyzerEngine.analyze(
      context.progress,
      config,
      context.profile.weeklyGoalHours,
      context.progress.totalStudyMinutes / 60
    );
  },

  // ── Recommendation Engine ───────────────────────────────────────────

  getRecommendations(
    context: BrainContext,
    config: BrainConfig = DEFAULT_BRAIN_CONFIG
  ): DailyRecommendations {
    const analysis = this.analyzeProgress(context, config);
    return recommendationEngine.generate(
      context.profile,
      analysis,
      context.content,
      config
    );
  },

  // ── Study Planner Engine ────────────────────────────────────────────

  generatePlan(
    context: BrainContext,
    config: BrainConfig = DEFAULT_BRAIN_CONFIG,
    granularity: PlannerInput["granularity"] = "weekly"
  ): PlannerOutput {
    const analysis = this.analyzeProgress(context, config);
    const input: PlannerInput = {
      certificationId: context.profile.targetCertificationId,
      examDate: context.profile.targetExamDate,
      dailyAvailableMinutes: context.profile.dailyAvailableMinutes,
      weeklyGoalHours: context.profile.weeklyGoalHours,
      granularity,
    };

    return studyPlannerEngine.generatePlan(
      input,
      context.profile,
      analysis,
      context.content,
      config
    );
  },

  getDailyPlan(
    context: BrainContext,
    config: BrainConfig = DEFAULT_BRAIN_CONFIG
  ): DailyPlan {
    const analysis = this.analyzeProgress(context, config);
    return studyPlannerEngine.generateDaily(
      context.profile,
      analysis,
      context.content,
      config
    );
  },

  getWeeklyPlan(
    context: BrainContext,
    config: BrainConfig = DEFAULT_BRAIN_CONFIG
  ): WeeklyPlan {
    const analysis = this.analyzeProgress(context, config);
    return studyPlannerEngine.generateWeekly(
      context.profile,
      analysis,
      context.content,
      config
    );
  },

  getMonthlyPlan(
    context: BrainContext,
    config: BrainConfig = DEFAULT_BRAIN_CONFIG
  ): MonthlyPlan {
    const analysis = this.analyzeProgress(context, config);
    return studyPlannerEngine.generateMonthly(
      context.profile,
      analysis,
      context.content,
      config
    );
  },

  // ── Readiness Engine ──────────────────────────────────────────────────

  assessReadiness(
    context: BrainContext,
    analysis?: ProgressAnalysis,
    config: BrainConfig = DEFAULT_BRAIN_CONFIG,
    readinessTrend = 0
  ): ReadinessAssessment {
    const progressAnalysis =
      analysis ?? this.analyzeProgress(context, config);
    return readinessEngine.assess(
      context.profile,
      progressAnalysis,
      config,
      readinessTrend
    );
  },

  // ── AI Memory ───────────────────────────────────────────────────────

  getMemory(context: BrainContext) {
    return aiMemoryEngine.exportStore(
      context.profile.id,
      context.profile.targetCertificationId
    );
  },

  getLearningHistory(
    context: BrainContext,
    limit = 20
  ) {
    return aiMemoryEngine.queryHistory({
      userId: context.profile.id,
      certificationId: context.profile.targetCertificationId,
      limit,
    });
  },

  getWeakConcepts(context: BrainContext) {
    return aiMemoryEngine.getWeakConcepts(
      context.profile.id,
      context.profile.targetCertificationId
    );
  },

  // ── Universal Content Engine ────────────────────────────────────────

  getContent(certificationId: string) {
    return contentEngine.getCertification(certificationId);
  },

  searchContent(
    certificationId: string,
    query: string
  ) {
    return contentEngine.search({
      certificationId,
      query,
    });
  },

  registerContent(content: BrainContext["content"]) {
    contentEngine.registerCertification(content);
  },
} as const;

export {
  studentProfileEngine,
  progressAnalyzerEngine,
  recommendationEngine,
  studyPlannerEngine,
  readinessEngine,
  aiMemoryEngine,
  contentEngine,
};

export { buildLegacyBrainContext } from "./adapters/legacy-data.adapter";
