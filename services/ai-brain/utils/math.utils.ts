/** Math and scoring utilities for AI Brain engines. */

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function weightedAverage(
  items: { value: number; weight: number }[]
): number {
  if (items.length === 0) return 0;
  const totalWeight = items.reduce((sum, item) => sum + item.weight, 0);
  if (totalWeight === 0) return 0;
  const weightedSum = items.reduce(
    (sum, item) => sum + item.value * item.weight,
    0
  );
  return weightedSum / totalWeight;
}

export function normalizeScore(value: number, min = 0, max = 100): number {
  return clamp(Math.round(value), min, max);
}

export function calculateAccuracy(
  correct: number,
  total: number
): number {
  if (total === 0) return 0;
  return normalizeScore((correct / total) * 100);
}

export function calculateTrend(
  current: number,
  previous: number
): "improving" | "stable" | "declining" {
  const delta = current - previous;
  if (delta >= 3) return "improving";
  if (delta <= -3) return "declining";
  return "stable";
}

export function priorityFromMastery(mastery: number): number {
  return clamp(100 - mastery, 1, 100);
}

export function sigmoidProbability(score: number, midpoint = 70, steepness = 0.08): number {
  const x = score - midpoint;
  return 1 / (1 + Math.exp(-steepness * x));
}

export function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function sortByPriority<T extends { priority: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.priority - a.priority);
}

export function topN<T>(items: T[], n: number): T[] {
  return items.slice(0, n);
}
