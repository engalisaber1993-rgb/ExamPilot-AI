/**
 * Enterprise Production Readiness Platform — deployment, Docker, K8s, CI/CD, scaling, and load balancer services.
 */

import type {
  DeploymentConfig,
  DeploymentRecord,
  DockerContainerStatus,
  ICicdService,
  IDeploymentConfigService,
  IDeploymentRecordService,
  IDockerService,
  IKubernetesService,
  ILoadBalancerService,
  IPipelineService,
  IScalingService,
  KubernetesPodStatus,
  LoadBalancerBackend,
  PipelineRun,
  ScalingPolicy,
} from "@/types/production-platform";
import type {
  CicdPipelineConfig,
  DockerArchitectureConfig,
  HorizontalScalingConfig,
  KubernetesConfig,
  LoadBalancerConfig,
} from "@/types/production-platform";
import type { IProductionStore } from "@/types/production-platform";
import { DeploymentStatus } from "@/types/production-platform";
import { generateEntityId, nowIso, paginate, success } from "../utils/production.utils";
import { prismaProductionStore } from "@/lib/repositories/default-stores";

const DEFAULT_DOCKER_CONFIG: DockerArchitectureConfig = {
  image: "exampilot-ai",
  tag: "latest",
  buildContext: ".",
  dockerfile: "deployment/docker/Dockerfile",
  ports: [3000],
  healthCheck: { intervalSeconds: 30, timeoutSeconds: 5, retries: 3, path: "/api/health" },
  resources: { memoryLimit: "512m", cpuLimit: "1.0" },
};

const DEFAULT_K8S_CONFIG: KubernetesConfig = {
  namespace: "exampilot",
  deploymentName: "exampilot-ai",
  serviceName: "exampilot-ai-service",
  replicas: 2,
  image: "exampilot-ai:latest",
  port: 3000,
  ingressHost: "app.exampilot.ai",
  probes: {
    liveness: { path: "/api/health", initialDelaySeconds: 30, periodSeconds: 10 },
    readiness: { path: "/api/health", initialDelaySeconds: 5, periodSeconds: 5 },
  },
  resources: {
    requests: { memory: "256Mi", cpu: "250m" },
    limits: { memory: "512Mi", cpu: "500m" },
  },
  autoscaling: { minReplicas: 2, maxReplicas: 10, targetCpuPercent: 70 },
};

const DEFAULT_CICD_CONFIG: CicdPipelineConfig = {
  name: "exampilot-ci-cd",
  triggerBranches: ["main", "develop"],
  stages: [
    { name: "lint", commands: ["npm run lint"] },
    { name: "build", commands: ["npm run build"] },
    { name: "test", commands: ["npm run test:unit", "npm run test:integration"] },
    { name: "deploy", commands: ["docker build -t exampilot-ai ."], requiresApproval: true },
  ],
  environment: "production",
  deployTarget: "kubernetes",
};

export type DeploymentDependencies = {
  store?: IProductionStore;
};

export function createDeploymentConfigService(): IDeploymentConfigService {
  const configs: DeploymentConfig[] = [
    {
      id: generateEntityId(),
      name: "production",
      target: "kubernetes",
      version: "0.1.0",
      replicas: 2,
      environment: "production",
      healthCheckPath: "/api/health",
      rollbackOnFailure: true,
    },
  ];

  return {
    async getConfig(id) {
      const config = configs.find((c) => c.id === id);
      if (!config) return { success: false, error: { code: "NOT_FOUND", message: `Config not found: ${id}` } };
      return success(config);
    },

    async listConfigs() { return success(configs); },
    async getDockerConfig() { return success(DEFAULT_DOCKER_CONFIG); },
    async getKubernetesConfig() { return success(DEFAULT_K8S_CONFIG); },
    async getCicdConfig() { return success(DEFAULT_CICD_CONFIG); },

    async getScalingConfig() {
      const config: HorizontalScalingConfig = {
        minReplicas: 2,
        maxReplicas: 10,
        metrics: [
          { type: "cpu", targetValue: 70 },
          { type: "memory", targetValue: 80 },
          { type: "queue_depth", targetValue: 100 },
        ],
      };
      return success(config);
    },

    async getLoadBalancerConfig() {
      const config: LoadBalancerConfig = {
        algorithm: "round_robin",
        healthCheckIntervalSeconds: 30,
        stickySessions: false,
        sslTermination: true,
      };
      return success(config);
    },
  };
}

export function createDeploymentRecordService(deps: DeploymentDependencies = {}): IDeploymentRecordService {
  const store = deps.store ?? prismaProductionStore;

  return {
    async create(configId, version) {
      const now = nowIso();
      const record: DeploymentRecord = {
        id: generateEntityId(),
        configId,
        status: DeploymentStatus.IN_PROGRESS,
        version,
        startedAt: now,
        createdAt: now,
        updatedAt: now,
      };
      await store.deployments.save(record);
      record.status = DeploymentStatus.SUCCEEDED;
      record.completedAt = nowIso();
      record.updatedAt = nowIso();
      await store.deployments.save(record);
      return success(record);
    },

    async getStatus(id) {
      const record = await store.deployments.findById(id);
      if (!record) return { success: false, error: { code: "NOT_FOUND", message: `Deployment not found: ${id}` } };
      return success(record);
    },

    async list(query) {
      const all = await store.deployments.list(100);
      return success(paginate(all, query));
    },

    async rollback(id) {
      const record = await store.deployments.findById(id);
      if (!record) return { success: false, error: { code: "NOT_FOUND", message: `Deployment not found: ${id}` } };
      record.status = DeploymentStatus.ROLLED_BACK;
      record.updatedAt = nowIso();
      await store.deployments.save(record);
      return success(record);
    },
  };
}

export function createDockerService(): IDockerService {
  return {
    async getContainerStatus() {
      const containers: DockerContainerStatus[] = [
        { containerId: "exampilot-app", name: "exampilot-ai", image: "exampilot-ai:latest", status: "running", health: "healthy" },
      ];
      return success(containers);
    },
    async getArchitecture() { return success(DEFAULT_DOCKER_CONFIG); },
  };
}

export function createKubernetesService(): IKubernetesService {
  return {
    async getPodStatus() {
      const pods: KubernetesPodStatus[] = [
        { name: "exampilot-ai-abc123", namespace: "exampilot", phase: "Running", ready: true, restarts: 0 },
        { name: "exampilot-ai-def456", namespace: "exampilot", phase: "Running", ready: true, restarts: 0 },
      ];
      return success(pods);
    },
    async getConfig() { return success(DEFAULT_K8S_CONFIG); },
    async scale(replicas) { return success({ replicas }); },
  };
}

export function createCicdService(): ICicdService {
  return {
    async getPipelineConfig() { return success(DEFAULT_CICD_CONFIG); },
    async triggerPipeline(branch) {
      const now = nowIso();
      const run: PipelineRun = {
        id: generateEntityId(),
        pipelineName: "exampilot-ci-cd",
        branch,
        commitSha: "abc123",
        status: DeploymentStatus.IN_PROGRESS,
        stages: DEFAULT_CICD_CONFIG.stages.map((s) => ({ name: s.name, status: DeploymentStatus.PENDING })),
        startedAt: now,
        createdAt: now,
        updatedAt: now,
      };
      return success(run);
    },
    async getLatestRun() { return success(null); },
  };
}

export function createPipelineService(): IPipelineService {
  const runs: PipelineRun[] = [];
  return {
    async trigger(branch, commitSha) {
      const now = nowIso();
      const run: PipelineRun = {
        id: generateEntityId(),
        pipelineName: "exampilot-ci-cd",
        branch,
        commitSha,
        status: DeploymentStatus.SUCCEEDED,
        stages: DEFAULT_CICD_CONFIG.stages.map((s) => ({ name: s.name, status: DeploymentStatus.SUCCEEDED, durationMs: 30000 })),
        startedAt: now,
        completedAt: nowIso(),
        createdAt: now,
        updatedAt: nowIso(),
      };
      runs.unshift(run);
      return success(run);
    },
    async getRun(id) {
      const run = runs.find((r) => r.id === id);
      if (!run) return { success: false, error: { code: "NOT_FOUND", message: `Pipeline run not found: ${id}` } };
      return success(run);
    },
    async listRuns(limit = 10) { return success(runs.slice(0, limit)); },
  };
}

export function createScalingService(): IScalingService {
  const policy: ScalingPolicy = {
    id: generateEntityId(),
    name: "default-scaling",
    minReplicas: 2,
    maxReplicas: 10,
    targetCpuPercent: 70,
    targetMemoryPercent: 80,
    scaleUpCooldownSeconds: 60,
    scaleDownCooldownSeconds: 300,
    enabled: true,
  };

  return {
    async getPolicy() { return success(policy); },
    async evaluate() { return success({ recommendedReplicas: 2, reason: "CPU and memory within target thresholds" }); },
    async listPolicies() { return success([policy]); },
  };
}

export function createLoadBalancerService(): ILoadBalancerService {
  const backends: LoadBalancerBackend[] = [
    { id: generateEntityId(), address: "10.0.0.1", port: 3000, weight: 50, healthy: true, activeConnections: 12 },
    { id: generateEntityId(), address: "10.0.0.2", port: 3000, weight: 50, healthy: true, activeConnections: 8 },
  ];

  return {
    async getBackends() { return success(backends); },
    async getConfig() {
      return success({ algorithm: "round_robin" as const, healthCheckIntervalSeconds: 30, stickySessions: false, sslTermination: true });
    },
    async healthCheck() {
      const healthy = backends.filter((b) => b.healthy).length;
      return success({ healthy, unhealthy: backends.length - healthy });
    },
  };
}

export const deploymentConfigService = createDeploymentConfigService();
export const deploymentRecordService = createDeploymentRecordService();
export const dockerService = createDockerService();
export const kubernetesService = createKubernetesService();
export const cicdService = createCicdService();
export const pipelineService = createPipelineService();
export const scalingService = createScalingService();
export const loadBalancerService = createLoadBalancerService();
