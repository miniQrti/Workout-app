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
