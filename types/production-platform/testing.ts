/**
 * Enterprise Production Readiness Platform — testing architecture types.
 */

import type { ProductionServiceResult } from "./result";
import type { SecurityChecklistItem, TestRunResult, TestSuiteDefinition } from "./models";
import type { TestRunQuery } from "./queries";
import type { TestSuiteType } from "./enums";
import type { PaginatedResult } from "./common";

/** Unit testing architecture service. */
export interface IUnitTestingService {
  listSuites(): Promise<ProductionServiceResult<TestSuiteDefinition[]>>;
  runSuite(suiteId: string): Promise<ProductionServiceResult<TestRunResult>>;
  getCoverage(): Promise<ProductionServiceResult<{ percent: number; files: number }>>;
}

/** Integration testing architecture service. */
export interface IIntegrationTestingService {
  listSuites(): Promise<ProductionServiceResult<TestSuiteDefinition[]>>;
  runSuite(suiteId: string): Promise<ProductionServiceResult<TestRunResult>>;
  runAll(): Promise<ProductionServiceResult<TestRunResult[]>>;
}

/** End-to-end testing structure service. */
export interface IE2eTestingService {
  listSuites(): Promise<ProductionServiceResult<TestSuiteDefinition[]>>;
  runSuite(suiteId: string): Promise<ProductionServiceResult<TestRunResult>>;
  getTestStructure(): Promise<ProductionServiceResult<{ directories: string[]; configFiles: string[] }>>;
}

/** Performance testing interfaces. */
export interface IPerformanceTestingService {
  runBenchmark(name: string): Promise<ProductionServiceResult<TestRunResult>>;
  getThresholds(): Promise<ProductionServiceResult<Record<string, number>>>;
  listResults(query?: TestRunQuery): Promise<ProductionServiceResult<PaginatedResult<TestRunResult>>>;
}

/** Load testing interfaces. */
export interface ILoadTestingService {
  runLoadTest(config: LoadTestConfig): Promise<ProductionServiceResult<TestRunResult>>;
  getDefaultConfig(): Promise<ProductionServiceResult<LoadTestConfig>>;
}

export type LoadTestConfig = {
  name: string;
  targetUrl: string;
  virtualUsers: number;
  durationSeconds: number;
  rampUpSeconds: number;
  thresholds: { p95Ms: number; errorRatePercent: number };
};

/** Security testing checklist service. */
export interface ISecurityTestingService {
  getChecklist(): Promise<ProductionServiceResult<SecurityChecklistItem[]>>;
  runCheck(checkId: string): Promise<ProductionServiceResult<SecurityChecklistItem>>;
  runAllChecks(): Promise<ProductionServiceResult<SecurityChecklistItem[]>>;
  getSummary(): Promise<ProductionServiceResult<{ passed: number; failed: number; total: number }>>;
}

/** Aggregated testing architecture service. */
export interface ITestingArchitectureService {
  unit: IUnitTestingService;
  integration: IIntegrationTestingService;
  e2e: IE2eTestingService;
  performance: IPerformanceTestingService;
  load: ILoadTestingService;
  security: ISecurityTestingService;
  runByType(type: TestSuiteType): Promise<ProductionServiceResult<TestRunResult[]>>;
}

export type TestingArchitectureDependencies = Record<string, never>;
