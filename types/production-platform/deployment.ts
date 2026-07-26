/**
 * Enterprise Production Readiness Platform — deployment configuration types.
 */

import type { DeploymentTarget, EnvironmentName } from "./common";
import type { ProductionServiceResult } from "./result";
import type {
  DeploymentConfig,
  DeploymentRecord,
  DockerContainerStatus,
  KubernetesPodStatus,
  PipelineRun,
  ScalingPolicy,
} from "./models";
import type { DeploymentQuery } from "./queries";
import type { PaginatedResult } from "./common";

/** Docker architecture configuration. */
export type DockerArchitectureConfig = {
  image: string;
  tag: string;
  registry?: string;
  buildContext: string;
  dockerfile: string;
  ports: number[];
  envFile?: string;
  healthCheck: { intervalSeconds: number; timeoutSeconds: number; retries: number; path: string };
  resources: { memoryLimit: string; cpuLimit: string };
};

/** Kubernetes deployment configuration. */
export type KubernetesConfig = {
  namespace: string;
  deploymentName: string;
  serviceName: string;
  replicas: number;
  image: string;
  port: number;
  ingressHost?: string;
  probes: {
    liveness: { path: string; initialDelaySeconds: number; periodSeconds: number };
    readiness: { path: string; initialDelaySeconds: number; periodSeconds: number };
  };
  resources: { requests: { memory: string; cpu: string }; limits: { memory: string; cpu: string } };
  autoscaling?: { minReplicas: number; maxReplicas: number; targetCpuPercent: number };
};

/** CI/CD pipeline configuration. */
export type CicdPipelineConfig = {
  name: string;
  triggerBranches: string[];
  stages: CicdStage[];
  environment: EnvironmentName;
  deployTarget: DeploymentTarget;
};

export type CicdStage = {
  name: string;
  commands: string[];
  requiresApproval?: boolean;
};

/** Horizontal scaling configuration. */
export type HorizontalScalingConfig = {
  minReplicas: number;
  maxReplicas: number;
  metrics: ScalingMetric[];
};

export type ScalingMetric = {
  type: "cpu" | "memory" | "requests" | "queue_depth";
  targetValue: number;
};

/** Load balancer configuration. */
export type LoadBalancerConfig = {
  algorithm: "round_robin" | "least_connections" | "ip_hash";
  healthCheckIntervalSeconds: number;
  stickySessions: boolean;
  sslTermination: boolean;
};

export interface IDeploymentConfigService {
  getConfig(id: string): Promise<ProductionServiceResult<DeploymentConfig>>;
  listConfigs(): Promise<ProductionServiceResult<DeploymentConfig[]>>;
  getDockerConfig(): Promise<ProductionServiceResult<DockerArchitectureConfig>>;
  getKubernetesConfig(): Promise<ProductionServiceResult<KubernetesConfig>>;
  getCicdConfig(): Promise<ProductionServiceResult<CicdPipelineConfig>>;
  getScalingConfig(): Promise<ProductionServiceResult<HorizontalScalingConfig>>;
  getLoadBalancerConfig(): Promise<ProductionServiceResult<LoadBalancerConfig>>;
}

export interface IDeploymentRecordService {
  create(configId: string, version: string): Promise<ProductionServiceResult<DeploymentRecord>>;
  getStatus(id: string): Promise<ProductionServiceResult<DeploymentRecord>>;
  list(query?: DeploymentQuery): Promise<ProductionServiceResult<PaginatedResult<DeploymentRecord>>>;
  rollback(id: string): Promise<ProductionServiceResult<DeploymentRecord>>;
}

export interface IPipelineService {
  trigger(branch: string, commitSha: string): Promise<ProductionServiceResult<PipelineRun>>;
  getRun(id: string): Promise<ProductionServiceResult<PipelineRun>>;
  listRuns(limit?: number): Promise<ProductionServiceResult<PipelineRun[]>>;
}

export interface IDockerService {
  getContainerStatus(): Promise<ProductionServiceResult<DockerContainerStatus[]>>;
  getArchitecture(): Promise<ProductionServiceResult<DockerArchitectureConfig>>;
}

export interface IKubernetesService {
  getPodStatus(): Promise<ProductionServiceResult<KubernetesPodStatus[]>>;
  getConfig(): Promise<ProductionServiceResult<KubernetesConfig>>;
  scale(replicas: number): Promise<ProductionServiceResult<{ replicas: number }>>;
}

export interface IScalingService {
  getPolicy(): Promise<ProductionServiceResult<ScalingPolicy>>;
  evaluate(): Promise<ProductionServiceResult<{ recommendedReplicas: number; reason: string }>>;
  listPolicies(): Promise<ProductionServiceResult<ScalingPolicy[]>>;
}

export interface ILoadBalancerService {
  getBackends(): Promise<ProductionServiceResult<import("./models").LoadBalancerBackend[]>>;
  getConfig(): Promise<ProductionServiceResult<LoadBalancerConfig>>;
  healthCheck(): Promise<ProductionServiceResult<{ healthy: number; unhealthy: number }>>;
}

export interface ICicdService {
  getPipelineConfig(): Promise<ProductionServiceResult<CicdPipelineConfig>>;
  triggerPipeline(branch: string): Promise<ProductionServiceResult<PipelineRun>>;
  getLatestRun(): Promise<ProductionServiceResult<PipelineRun | null>>;
}
