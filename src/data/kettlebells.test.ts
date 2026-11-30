import { describe, expect, it } from "vitest";
import { KETTLEBELL_EXERCISES, KETTLEBELL_PLANS } from "./kettlebells";
import { EXERCISES } from "./exercises";
import { PLANS } from "./plans";
import { MUSCLES } from "./muscles";
import { validatePlan } from "./planResolver";
import { defaultSettings } from "../store/appState";
import { makeBackup, parseBackup } from "../store/backup";
import { suggestProgression } from "../store/progression";
import { buildExerciseIndex } from "../store/selectors";
import { makeLog } from "../store/testUtils";

describe("kettlebell programs", () => {
  it("offers three valid programs with only known kettlebell exercises", () => {
    expect(Object.keys(KETTLEBELL_PLANS)).toHaveLength(3);
    for (const plan of Object.values(KETTLEBELL_PLANS)) {
      expect(PLANS[plan.id]).toBe(plan);
      expect(validatePlan(plan)).toEqual([]);
      expect(plan.days).toHaveLength(plan.id === "kettlebell-variety" ? 3 : 2);
      expect(plan.schedule.rotation.filter(s => s.type === "workout")).toHaveLength(plan.daysPerWeek);
      for (const day of plan.days) for (const pe of day.exercises) {
        expect(EXERCISES[pe.exerciseId]?.equipment).toBe("kettlebell");
        expect(pe.sets).toBeGreaterThan(0);
      }
    }
    expect(KETTLEBELL_PLANS["kettlebell-foundations"]!.days.flatMap(d => d.exercises).some(e => e.exerciseId === "kb-swing")).toBe(false);
  });

  it("has valid muscle mappings and bilingual instructions for every move", () => {
    for (const ex of Object.values(KETTLEBELL_EXERCISES)) {
      for (const m of ex.muscles) expect(MUSCLES[m], m).toBeDefined();
      expect(MUSCLES[ex.primaryMuscle]).toBeDefined();
      expect(ex.tip?.en).toBeTruthy();
      expect(ex.tip?.de).toBeTruthy();
    }
  });

  it("restores custom kettlebell exercises, plans and the active built-in plan", () => {
    const ex = { ...EXERCISES["kb-row"]!, id: "custom-kb-row" };
    const plan = structuredClone(KETTLEBELL_PLANS["kettlebell-foundations"]!);
    plan.id = "custom-kb-plan";
    plan.days[0]!.exercises[0]!.exerciseId = ex.id;
    const settings = { ...defaultSettings(), activePlanId: "kettlebell-strength", customExercises: [ex], customPlans: [plan] };
    const restored = parseBackup(JSON.stringify(makeBackup(settings, [])), defaultSettings());
    expect(restored.settings.activePlanId).toBe("kettlebell-strength");
    expect(restored.settings.customExercises?.[0]?.equipment).toBe("kettlebell");
    expect(restored.settings.customPlans?.[0]?.days[0]?.exercises[0]?.exerciseId).toBe(ex.id);
  });

  it.each([1, 2])("still imports schema %s backups", (schemaVersion) => {
    const backup = { ...makeBackup(defaultSettings(), []), schemaVersion };
    expect(parseBackup(JSON.stringify(backup), defaultSettings()).settings.activePlanId).toBe(defaultSettings().activePlanId);
  });

  it.each(["kg", "lb"] as const)("uses standard progression for every kettlebell exercise in %s", (unit) => {
    for (const ex of Object.values(KETTLEBELL_EXERCISES)) {
      for (const feel of ["easy", "good", "hard", "tough"] as const) {
        const logs = [10, 5].map(days => makeLog(days, [{ exId: ex.id, feel, sets: [[16, ex.defaultReps]] }]));
        const index = buildExerciseIndex(logs);
        const standard = suggestProgression(index, { ...ex, equipment: "dumbbell" }, ex.defaultReps, unit)!;
        expect(suggestProgression(index, ex, ex.defaultReps, unit)).toEqual({ ...standard, e1rmKg: null });
      }
    }
  });
});
