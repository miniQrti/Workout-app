import type { Plan } from "../types";
import { demoUrl } from "../data/exercises";
import { getExercise, resolveExerciseName } from "../data/exerciseResolver";
import { dayMuscleGroups } from "../data/mobility";
import { useApp } from "../store/appState";
import { localize, useLang } from "../i18n";

/**
 * Read-only render of a plan's weekly layout + days. Shared by the Programs
 * plan cards and the plan builder's live preview so both stay visually identical.
 */
export default function PlanPreview({ plan, showDemoLinks = true }: { plan: Plan; showDemoLinks?: boolean }) {
  const { state } = useApp();
  const { t, lang } = useLang();

  return (
    <div>
      {/* Weekly layout */}
      <div style={{ fontSize: 12, color: "var(--text-2)", fontWeight: 600, marginBottom: 6 }}>
        {t("programs.week_layout")}
      </div>
      <div style={{ display: "flex", gap: 4, marginBottom: 12, flexWrap: "wrap" }}>
        {plan.schedule.rotation.map((slot, i) => {
          const label = slot.type === "workout"
            ? localize(plan.days.find((d) => d.id === slot.dayId)?.name, lang) || "?"
            : slot.type === "cardio" ? t("programs.cardio") : t("programs.rest");
          return (
            <span key={i} className={`chip${slot.type === "workout" ? " chip-accent" : ""}`} style={{ fontSize: 11 }}>
              {label}
            </span>
          );
        })}
      </div>

      {plan.days.map((day) => (
        <div key={day.id} style={{ marginBottom: 12 }}>
          <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 4 }}>{localize(day.name, lang)}</div>
          {(() => {
            const groups = dayMuscleGroups(day.exercises.map((pe) => pe.exerciseId), state.settings);
            if (groups.length === 0) return null;
            return (
              <div style={{ fontSize: 11, color: "var(--text-3)", marginBottom: 4 }}>
                {t("programs.targets")}: {groups.map((g) => t(`muscle.${g}`)).join(" · ")}
              </div>
            );
          })()}
          {day.exercises.map((pe, i) => (
            <div key={`${pe.exerciseId}-${i}`} className="row" style={{ fontSize: 12, color: "var(--text-2)", padding: "2px 0" }}>
              <span>
                {resolveExerciseName(pe.exerciseId, state.settings)}{" "}
                {showDemoLinks && (
                  <a
                    href={demoUrl(resolveExerciseName(pe.exerciseId, state.settings))}
                    target="_blank" rel="noopener noreferrer"
                    style={{ textDecoration: "none", fontSize: 11 }}
                  >
                    ▶
                  </a>
                )}
              </span>
              <span>{pe.sets} × {pe.reps}{getExercise(pe.exerciseId, state.settings)?.repType === "seconds" ? " s" : ""}</span>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
