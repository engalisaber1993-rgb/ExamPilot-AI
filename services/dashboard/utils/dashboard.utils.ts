/**
 * Enterprise Live Dashboard — utility helpers.
 */

export function nowIso(): string {
  return new Date().toISOString();
}

export function daysBetween(from: string, to: string): number {
  const start = new Date(from);
  const end = new Date(to);
  const diff = end.getTime() - start.getTime();
  return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
}

export function toDateString(date: Date = new Date()): string {
  return date.toISOString().split("T")[0]!;
}

export function getPassProbability(readiness: number, trend: number): number {
  const base = Math.min(95, Math.max(5, readiness));
  const adjusted = base + trend * 0.5;
  return Math.round(Math.min(99, Math.max(1, adjusted)));
}

export function computeXpLevel(totalXp: number): { level: number; xpToNextLevel: number } {
  const level = Math.floor(Math.sqrt(totalXp / 100)) + 1;
  const xpForCurrentLevel = Math.pow(level - 1, 2) * 100;
  const xpForNextLevel = Math.pow(level, 2) * 100;
  return { level, xpToNextLevel: xpForNextLevel - totalXp + xpForCurrentLevel };
}

export function getLevelName(level: number): string {
  if (level >= 20) return "Master";
  if (level >= 15) return "Expert";
  if (level >= 10) return "Advanced";
  if (level >= 5) return "Intermediate";
  return "Beginner";
}

export function mapTrend(value: number): "up" | "down" | "stable" {
  if (value > 2) return "up";
  if (value < -2) return "down";
  return "stable";
}

export function mapRiskLevel(score: number): "low" | "moderate" | "high" | "critical" {
  if (score >= 80) return "critical";
  if (score >= 60) return "high";
  if (score >= 35) return "moderate";
  return "low";
}
