import type { Exercise, Settings } from "../types";
import { applyCycleTone, currentTone } from "./cycle";
import { availableKettlebellWeight } from "./profile";
import { suggestProgression, type SuggestionAction } from "./progression";
import { applyReturnAdjustment, type ReturnAdjustment } from "./returnToTraining";
import { lastEntry, type ExerciseIndex } from "./selectors";

export function workoutCoaching(
  index: ExerciseIndex,
  exercise: Exercise | undefined,
  targetReps: number,
  settings: Settings,
  returnPlan: ReturnAdjustment | null,
) {
  const inventory = exercise?.equipment === "kettlebell" ? settings.kettlebellInventory : undefined;
  const restricted = Boolean(inventory?.length);
  const base = exercise ? suggestProgression(index, exercise, targetReps, settings.unit, !restricted) : null;
  const toned = applyCycleTone(base, currentTone(settings.cycle));
  const suggestion = applyReturnAdjustment(toned, returnPlan, settings.unit, !restricted);
  if (!inventory?.length || !exercise) return { suggestion, unavailable: false };

  const quantity = exercise.kettlebellQuantity ?? 1;
  const weightKg = availableKettlebellWeight(inventory, suggestion?.weightKg ?? Number.MAX_VALUE, quantity);
  if (weightKg === undefined) return { suggestion: null, unavailable: true };
  if (!suggestion || weightKg === suggestion.weightKg) return { suggestion, unavailable: false };

  const canProgressReps = !returnPlan && exercise.repType === "reps" &&
    suggestion.action === "increase" && Math.abs(weightKg - suggestion.lastWeightKg) <= 1e-8;
  const last = canProgressReps ? lastEntry(index, exercise.id) : undefined;
  const previousReps = last ? Math.min(...last.sets.map((set) => set.reps)) : targetReps;
  const nextReps = Math.min(targetReps + 3, previousReps + 1);
  const repTarget = last && nextReps > previousReps ? nextReps : undefined;

  const action: SuggestionAction = suggestion.action === "deload" ? "deload" :
    weightKg < suggestion.lastWeightKg ? "decrease" :
      weightKg > suggestion.lastWeightKg ? "increase" : "hold";
  return {
    unavailable: false,
    repTarget,
    suggestion: {
      ...suggestion,
      weightKg,
      action,
      ...(repTarget ? { reasonKey: "inventory.rep_progression", reasonVars: { reps: repTarget } } :
        suggestion.action === "deload" || suggestion.action === "hold" ? {} :
          { reasonKey: "inventory.adjusted", reasonVars: undefined }),
    },
  };
}
