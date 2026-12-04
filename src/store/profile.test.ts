import { describe, expect, it } from "vitest";
import { defaultSettings } from "./appState";
import { makeBackup, parseBackup } from "./backup";
import { estimateActiveCalories, latestWeight, weightCheckDue, workoutCalorieEstimate } from "./profile";
import { makeLog } from "./testUtils";
import { en } from "../i18n/en";
import { de } from "../i18n/de";

const first = { weightKg: 80, measuredAt: "2026-11-01T08:00:00Z" };
const second = { weightKg: 75, measuredAt: "2026-11-10T08:00:00Z" };
const profile = { age: 42, heightCm: 177.8, weights: [first, second] };
const workout = makeLog(0, [{ exId: "kb-row", sets: [[12, 10]] }], {
  startedAt: "2026-11-04T08:00:00Z",
  completedAt: "2026-11-04T09:00:00Z",
});

describe("optional profile and estimates", () => {
  it("selects the latest measurement at the workout start and excludes resting energy", () => {
    expect(latestWeight({ weights: [second, first] }, Date.parse(workout.startedAt))).toEqual(first);
    expect(workoutCalorieEstimate(workout, profile)).toEqual({ activeKcal: 210, weightKg: 80, met: 3.5 });
    expect(workoutCalorieEstimate(workout, { weights: [second] })).toBeUndefined();
    expect(workoutCalorieEstimate({ ...workout, exercises: [] }, profile)).toBeUndefined();
    expect(estimateActiveCalories(80, 0)).toBeUndefined();
  });

  it("requires a weight and waits seven days after either a measurement or postponement", () => {
    const now = Date.parse("2026-11-17T08:00:00Z");
    expect(weightCheckDue(undefined, now)).toBe(false);
    expect(weightCheckDue({ weights: [], age: 42 }, now)).toBe(false);
    expect(weightCheckDue(profile, now - 1)).toBe(false);
    expect(weightCheckDue(profile, now)).toBe(true);
    const postponed = { ...profile, reminderSkippedAt: new Date(now).toISOString() };
    expect(weightCheckDue(postponed, now + 86_400_000)).toBe(false);
    expect(weightCheckDue(postponed, now + 7 * 86_400_000)).toBe(true);
  });

  it("round-trips release data and keeps historical estimates after profile edits", () => {
    const defaults = defaultSettings();
    const settings = {
      ...defaults,
      unit: "lb" as const,
      profileUnit: "kg" as const,
      profile: { ...profile, reminderSkippedAt: second.measuredAt },
      kettlebellInventory: [{ weightKg: 12, quantity: 2 }],
      customExercises: [{
        id: "kb-custom", name: "Double press", muscles: ["front-delts"], primaryMuscle: "front-delts",
        equipment: "kettlebell" as const, kettlebellQuantity: 2 as const,
        repType: "reps" as const, defaultSets: 3, defaultReps: 5, restSecs: 90,
      }],
    };
    const log = { ...workout, calorieEstimate: workoutCalorieEstimate(workout, profile), completedEarly: true };
    const restored = parseBackup(JSON.stringify(makeBackup(settings, [log])), defaults);
    expect(restored.settings).toMatchObject(settings);
    expect(restored.logs[0]).toMatchObject({ ...log, completedAt: "2026-11-04T09:00:00.000Z" });
    expect(workoutCalorieEstimate(restored.logs[0]!, { weights: [{ ...first, weightKg: 90 }] }))
      .toEqual(log.calorieEstimate);
  });

  it("accepts old backups and isolates malformed optional data", () => {
    const defaults = defaultSettings();
    const legacy = { ...makeBackup(defaults, [workout]), schemaVersion: 1 };
    const old = parseBackup(JSON.stringify(legacy), defaults);
    expect(old.logs).toHaveLength(1);
    expect(old.settings.profile).toBeUndefined();
    expect(old.settings.profileUnit).toBeUndefined();
    const bad = {
      ...legacy,
      settings: { ...defaults, profile: { age: 151, weights: [null, second] }, kettlebellInventory: [{ weightKg: 20, quantity: 0 }] },
      logs: [{ ...workout, calorieEstimate: { activeKcal: -2, met: 1, weightKg: 80 } }],
    };
    const restored = parseBackup(JSON.stringify(bad), defaults);
    expect(restored.settings.profile).toEqual({ weights: [second] });
    expect(restored.settings.kettlebellInventory).toBeUndefined();
    expect(restored.logs[0]?.calorieEstimate).toBeUndefined();
  });

  it("translates every release UI string in both languages", () => {
    const keys = (dictionary: Record<string, string>) => Object.keys(dictionary)
      .filter((key) => /^(profile\.|inventory\.|summary\.active_calories)/.test(key)).sort();
    expect(keys(en)).toEqual(keys(de));
    for (const key of keys(en)) {
      expect(de[key]).toBeTruthy();
      expect(de[key]).not.toEqual(en[key]);
    }
  });
});
