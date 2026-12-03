// Pure helpers for the optional personal profile and equipment inventory.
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
}
const positive = (n: number) => Number.isFinite(n) && n > 0;
export function latestWeight(profile?: PersonalProfile): WeightMeasurement | undefined {
  return (profile?.weights ?? []).filter(w => positive(w.weightKg) && Number.isFinite(Date.parse(w.measuredAt)))
    .sort((a,b) => Date.parse(b.measuredAt) - Date.parse(a.measuredAt))[0];
}
export function weightCheckDue(profile: PersonalProfile | undefined, now = Date.now()): boolean {
  const last = latestWeight(profile);
  const dates = [last?.measuredAt, profile?.reminderSkippedAt].map(d => d ? Date.parse(d) : NaN).filter(Number.isFinite);
  return dates.length === 0 || now - Math.max(...dates) >= 7 * 86400000;
}
export function estimateActiveCalories(weightKg: number, durationSecs: number, met = 3.5): CalorieEstimate | undefined {
  if (!positive(weightKg) || !positive(durationSecs) || !Number.isFinite(met) || met <= 1) return undefined;
  return { activeKcal: Math.round((met - 1) * 3.5 * weightKg / 200 * durationSecs / 60), weightKg, met };
}
/** Per-bell weight. Undefined means no suitable configured weight. */
export function availableKettlebellWeight(inventory: KettlebellEntry[], targetKg: number, quantity = 1): number | undefined {
  if (!positive(targetKg) || !Number.isInteger(quantity) || quantity < 1) return undefined;
  return inventory.filter(e => positive(e.weightKg) && Number.isInteger(e.quantity) && e.quantity >= quantity && e.weightKg <= targetKg + 1e-8)
    .map(e => e.weightKg).sort((a,b) => b-a)[0];
}
