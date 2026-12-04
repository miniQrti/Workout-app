import type { WorkoutLog } from "../types";

export interface WeightMeasurement {
  weightKg: number;
  measuredAt: string;
}

export interface PersonalProfile {
  age?: number;
  heightCm?: number;
  weights: WeightMeasurement[];
  reminderSkippedAt?: string;
}

export interface KettlebellEntry {
  weightKg: number;
  quantity: number;
}

export interface CalorieEstimate {
  activeKcal: number;
  weightKg: number;
  met: number;
  // The elapsed time used for the estimate is stored on the workout log.
}

const WEEK_MS = 7 * 86_400_000;
const positive = (n: number) => Number.isFinite(n) && n > 0;
const inRange = (n: unknown, min: number, max: number): n is number =>
  typeof n === "number" && n >= min && n <= max;
const timestamp = (value: unknown): value is string =>
  typeof value === "string" && Number.isFinite(Date.parse(value));
const record = (value: unknown): Record<string, unknown> | undefined =>
  value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown> : undefined;

export const validBodyWeight = (value: unknown): value is number => inRange(value, 10, 500);
export const validAge = (value: unknown): value is number => inRange(value, 1, 120) && Number.isInteger(value);
export const validHeight = (value: unknown): value is number => inRange(value, 30, 280);
export const validBellWeight = (value: unknown): value is number => typeof value === "number" && positive(value) && value <= 200;
export const validBellQuantity = (value: unknown): value is number => inRange(value, 1, 99) && Number.isInteger(value);

export function normalizeProfile(value: unknown): PersonalProfile | undefined {
  const raw = record(value);
  if (!raw) return undefined;
  const weights = (Array.isArray(raw.weights) ? raw.weights : []).flatMap((value) => {
    const entry = record(value);
    return entry && validBodyWeight(entry.weightKg) && timestamp(entry.measuredAt)
      ? [{ weightKg: entry.weightKg, measuredAt: entry.measuredAt }] : [];
  });
  return {
    weights: weights.sort((a, b) => Date.parse(a.measuredAt) - Date.parse(b.measuredAt)),
    ...(validAge(raw.age) ? { age: raw.age } : {}),
    ...(validHeight(raw.heightCm) ? { heightCm: raw.heightCm } : {}),
    ...(timestamp(raw.reminderSkippedAt) ? { reminderSkippedAt: raw.reminderSkippedAt } : {}),
  };
}

export function normalizeInventory(value: unknown): KettlebellEntry[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const entries = new Map<number, KettlebellEntry>();
  for (const valueEntry of value) {
    const entry = record(valueEntry);
    if (entry && validBellWeight(entry.weightKg) && validBellQuantity(entry.quantity)) {
      entries.set(entry.weightKg, { weightKg: entry.weightKg, quantity: entry.quantity });
    }
  }
  return entries.size ? [...entries.values()].sort((a, b) => a.weightKg - b.weightKg) : undefined;
}

export function latestWeight(profile?: PersonalProfile, at = Date.now()): WeightMeasurement | undefined {
  return profile?.weights.reduce<WeightMeasurement | undefined>((latest, weight) => {
    const time = Date.parse(weight.measuredAt);
    return time <= at && (!latest || time >= Date.parse(latest.measuredAt)) ? weight : latest;
  }, undefined);
}

export function weightCheckDue(profile: PersonalProfile | undefined, now = Date.now()): boolean {
  const last = latestWeight(profile, now);
  if (!last) return false;
  const skipped = Date.parse(profile?.reminderSkippedAt ?? "");
  return now - Math.max(Date.parse(last.measuredAt), skipped <= now ? skipped : 0) >= WEEK_MS;
}

export function estimateActiveCalories(weightKg: number, durationSecs: number, met = 3.5): CalorieEstimate | undefined {
  if (!validBodyWeight(weightKg) || !positive(durationSecs) || !Number.isFinite(met) || met <= 1) return undefined;
  const activeKcal = Math.round((met - 1) * 3.5 * weightKg / 200 * durationSecs / 60);
  return Number.isFinite(activeKcal) ? { activeKcal, weightKg, met } : undefined;
}

export function workoutCalorieEstimate(log: WorkoutLog, profile?: PersonalProfile): CalorieEstimate | undefined {
  if (log.calorieEstimate) return log.calorieEstimate;
  if (!log.exercises.some((exercise) => exercise.sets.some((set) => set.completed))) return undefined;
  const weight = latestWeight(profile, Date.parse(log.startedAt));
  return weight && estimateActiveCalories(weight.weightKg, log.durationSecs);
}

export function normalizeCalorieEstimate(value: unknown): CalorieEstimate | undefined {
  const raw = record(value);
  if (!raw) return undefined;
  const { activeKcal, weightKg, met } = raw;
  if (typeof activeKcal !== "number" || !Number.isInteger(activeKcal) || activeKcal < 0 ||
      !validBodyWeight(weightKg) || typeof met !== "number" || !Number.isFinite(met) || met <= 1) return undefined;
  return { activeKcal, weightKg, met };
}

/** Per-bell weight. Undefined means no suitable configured weight. */
export function availableKettlebellWeight(inventory: KettlebellEntry[], targetKg: number, quantity = 1): number | undefined {
  if (!positive(targetKg)) return undefined;
  return inventory.reduce<number | undefined>((best, entry) =>
    entry.quantity >= quantity && entry.weightKg <= targetKg + 1e-8 && entry.weightKg > (best ?? 0)
      ? entry.weightKg : best, undefined);
}
