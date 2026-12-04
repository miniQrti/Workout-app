import { describe, expect, it } from "vitest";
import { EXERCISES } from "../data/exercises";
import { KETTLEBELL_PLANS } from "../data/kettlebells";
import { defaultSettings } from "./appState";
import { applyCycleTone } from "./cycle";
import { suggestProgression } from "./progression";
import { applyReturnAdjustment, returnAdjustment } from "./returnToTraining";
import { buildExerciseIndex } from "./selectors";
import { nextDayIndexAfter } from "./session";
import { makeLog } from "./testUtils";
import { workoutCoaching } from "./workoutCoaching";

const ex = EXERCISES["kb-goblet-squat"]!;
describe("kettlebell coaching integration", () => {
  it("holds for incomplete sets, missed reps and fatigue before increasing", () => {
    const cases = [
      { sets: [[16, 10, true], [16, 10, false]], reason: "coach.hold_incomplete" },
      { sets: [[16, 10, true], [16, 8, true]], reason: "coach.hold_reps" },
      { sets: [[16, 10, true], [12, 10, true]], reason: "coach.hold_fatigue" },
    ] as const;
    for (const c of cases) {
      const log = makeLog(1, [{ exId: ex.id, feel: "easy", sets: c.sets.map(s => [...s]) }]);
      const suggestion = suggestProgression(buildExerciseIndex([log]), ex, 10, "kg")!;
      expect(suggestion.action).toBe("hold");
      expect(suggestion.reasonKey).toBe(c.reason);
      expect(suggestion.weightKg).toBe(16);
    }
  });

  it("preserves optional cycle coaching for kettlebells", () => {
    const log = makeLog(1, [{ exId: ex.id, feel: "easy", sets: [[16, 10]] }]);
    const suggestion = suggestProgression(buildExerciseIndex([log]), ex, 10, "kg")!;
    expect(suggestion.action).toBe("increase");
    expect(applyCycleTone(suggestion, "low")?.weightKg).toBe(16);
    expect(applyCycleTone(suggestion, "low")?.action).toBe("hold");
  });

  it.each(["kg", "lb"] as const)("caps progression after a break for all kettlebell programs in %s", unit => {
    const today = new Date(2026, 10, 30, 12);
    const lastDate = new Date(2026, 10, 9, 12).toISOString();
    const log = makeLog(0, [{ exId: ex.id, feel: "easy", sets: [[16, 10]] }], { startedAt: lastDate, completedAt: lastDate });
    const suggestion = suggestProgression(buildExerciseIndex([log]), ex, 10, unit)!;
    for (const plan of Object.values(KETTLEBELL_PLANS)) {
      const adjustment = returnAdjustment([log], plan, today)!;
      expect(adjustment.daysAway).toBe(21);
      const result = applyReturnAdjustment(suggestion, adjustment, unit)!;
      expect(result.action).toBe("deload");
      expect(result.weightKg).toBeLessThanOrEqual(16 * adjustment.factor);
      expect(result.reasonKey).toBe("coach.return_after_break");
      const cautious = { ...suggestion, weightKg: 8, action: "deload" as const };
      expect(applyReturnAdjustment(cautious, adjustment, unit)).toBe(cautious);
    }
  });

  it("advances A → B → C → A and can repeat an unfinished day", () => {
    const plan = KETTLEBELL_PLANS["kettlebell-variety"]!;
    expect(plan.difficulty).toBe("intermediate");
    expect(plan.daysPerWeek).toBe(3);
    expect(new Set(plan.days.map(d => JSON.stringify(d.exercises))).size).toBe(3);
    for (const [i, day] of plan.days.entries()) {
      const log = makeLog(0, [], { planId: plan.id, dayId: day.id });
      expect(nextDayIndexAfter(log, defaultSettings())).toBe((i + 1) % 3);
      expect(nextDayIndexAfter({ ...log, repeatDay: true, completedEarly: true }, defaultSettings())).toBe(i);
    }
  });
});

describe("inventory-aware workout recommendations", () => {
  const settings = {
    ...defaultSettings(), unit: "kg" as const,
    kettlebellInventory: [{ weightKg: 12.1, quantity: 2 }, { weightKg: 16, quantity: 1 }, { weightKg: 28, quantity: 2 }],
  };
  const log = makeLog(1, [{ exId: ex.id, feel: "easy", sets: [[16, 10], [16, 10]] }]);
  const index = buildExerciseIndex([log]);

  it("progresses reps when the next weight is unavailable, with a bounded rep target", () => {
    const result = workoutCoaching(index, ex, 10, settings, null);
    expect(result.suggestion?.weightKg).toBe(16);
    expect(result.repTarget).toBe(11);
    const capped = makeLog(1, [{ exId: ex.id, feel: "easy", sets: [[16, 13]] }]);
    expect(workoutCoaching(buildExerciseIndex([capped]), ex, 10, settings, null).repTarget).toBeUndefined();
  });

  it("requires matching pairs without rounding up or filling an unsuitable weight", () => {
    const pair = { ...ex, kettlebellQuantity: 2 as const };
    expect(workoutCoaching(index, pair, 10, settings, null).suggestion?.weightKg).toBe(12.1);
    const tooHeavy = { ...settings, kettlebellInventory: settings.kettlebellInventory.slice(1) };
    expect(workoutCoaching(index, pair, 10, tooHeavy, null)).toMatchObject({ suggestion: null, unavailable: true });
    expect(workoutCoaching(new Map(), pair, 10, { ...settings, kettlebellInventory: [{ weightKg: 16, quantity: 1 }] }, null))
      .toMatchObject({ suggestion: null, unavailable: true });
  });

  it.each(["kg", "lb"] as const)("applies the exact return cap in %s for built-in and custom plans", (unit) => {
    const custom = { ...KETTLEBELL_PLANS["kettlebell-variety"]!, id: "custom" };
    const afterBreak = new Date(Date.now() + 21 * 86_400_000);
    for (const plan of [...Object.values(KETTLEBELL_PLANS), custom]) {
      const adjustment = returnAdjustment([log], plan, afterBreak)!;
      const result = workoutCoaching(index, ex, 10, { ...settings, unit }, adjustment);
      expect(result.suggestion?.weightKg).toBe(12.1);
      expect(result.repTarget).toBeUndefined();
    }
    const small = makeLog(1, [{ exId: ex.id, feel: "easy", sets: [[1, 10]] }]);
    const strict = workoutCoaching(buildExerciseIndex([small]), ex, 10, {
      ...settings, unit, kettlebellInventory: [{ weightKg: 1, quantity: 1 }],
    }, { daysAway: 20, factor: 0.8, reductionPercent: 20 });
    expect(strict).toMatchObject({ suggestion: null, unavailable: true });
  });

  it("preserves the unrestricted recommendation when inventory is absent or empty", () => {
    const expected = suggestProgression(index, ex, 10, settings.unit);
    for (const kettlebellInventory of [undefined, []]) {
      expect(workoutCoaching(index, ex, 10, { ...settings, kettlebellInventory }, null).suggestion).toEqual(expected);
    }
  });
});
