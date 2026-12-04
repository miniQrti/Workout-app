import ProfileSection from "../components/ProfileSection";
import { useMemo, useState } from "react";
import { useApp } from "../store/appState";
import { getPlan } from "../data/planResolver";
import { getExercise, resolveExerciseName } from "../data/exerciseResolver";
import { workoutCoaching } from "../store/workoutCoaching";
import { preferredExercisesForDay } from "../store/exercisePreferences";
import { getPR } from "../store/selectors";
import { consistencyStats, thisWeekWorkouts } from "../store/analytics";
import { needsRecovery, slotForDate, trainedOn, weekOverview, type WeekDayOverview } from "../store/schedule";
import { isPeriodDay } from "../store/cycle";
import { returnAdjustment } from "../store/returnToTraining";
import CycleCard from "../components/CycleCard";
import { localize, localeOf, useLang } from "../i18n";
import { displayWeight, displayInventoryWeight } from "../lib/units";
import { parseDate } from "../lib/dates";
import { Button, Card, Chip, Sheet, StatCard, StatRow, EmptyState } from "../ui/kit";
import { IconCheck, IconFlame } from "../ui/icons";

function greetingKey(): string {
  const h = new Date().getHours();
  if (h < 12) return "home.greeting.morning";
  if (h < 18) return "home.greeting.afternoon";
  return "home.greeting.evening";
}

/** Mon–Sun strip: the plan's intended layout plus what actually happened. */
function WeekStrip({ week, locale, periodDots }: {
  week: WeekDayOverview[];
  locale: string;
  /** Predicted/actual period days, aligned to `week`; drawn as a small dot. */
  periodDots?: boolean[];
}) {
  const { t } = useLang();
  return (
    <Card className="week-strip">
      <div style={{ display: "flex", gap: 6 }}>
        {week.map((d, i) => {
          const type = d.slot?.type;
          const bg = d.trained
            ? "var(--accent)"
            : type === "workout"
              ? "var(--accent-soft)"
              : type === "cardio"
                ? "var(--gold-soft)"
                : "var(--surface-2)";
          const fg = d.trained
            ? "var(--accent-contrast)"
            : type === "workout"
              ? "var(--accent)"
              : type === "cardio"
                ? "var(--gold)"
                : "var(--text-3)";
          return (
            <div key={i} style={{ flex: 1, textAlign: "center" }}>
              <div style={{
                fontSize: 10, fontWeight: d.isToday ? 800 : 600,
                color: d.isToday ? "var(--accent)" : "var(--text-3)",
                textTransform: "uppercase",
              }}>
                {d.date.toLocaleDateString(locale, { weekday: "short" }).slice(0, 2)}
              </div>
              <div style={{
                margin: "5px auto 0", width: 27, height: 27, borderRadius: "50%",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, fontWeight: 700,
                background: bg, color: fg,
                boxShadow: d.isToday ? "0 0 0 2px var(--accent)" : "none",
              }}>
                {d.trained
                  ? <IconCheck size={13} />
                  : type === "workout"
                    ? t("home.strip_workout")
                    : type === "cardio"
                      ? t("home.strip_cardio")
                      : "–"}
              </div>
              <div style={{
                width: 4, height: 4, borderRadius: "50%", margin: "3px auto 0",
                background: "var(--red)", opacity: 0.7,
                visibility: periodDots?.[i] ? "visible" : "hidden",
              }} />
            </div>
          );
        })}
      </div>
    </Card>
  );
}

export default function Home({
  onStart, onResume,
}: {
  onStart: (dayIdx: number) => void;
  onResume: () => void;
}) {
  const { state, dispatch, index } = useApp();
  const { t, lang } = useLang();
  const locale = localeOf(lang);
  const [dayPicker, setDayPicker] = useState(false);

  const { settings, logs, session, sessionRecovered } = state;
  const unit = settings.unit;
  const plan = getPlan(settings.activePlanId, settings);
  const dayIdx = plan ? settings.nextDayIdx % plan.days.length : 0;
  const day = plan?.days[dayIdx];
  const returnPlan = useMemo(() => returnAdjustment(logs, plan), [logs, plan]);

  const coach = useMemo(() => {
    if (!day || !plan) return [];
    const preferred = preferredExercisesForDay(plan.id, day, logs, settings);
    return day.exercises.map((pe, slot) => {
      const exerciseId = preferred[slot] ?? pe.exerciseId;
      const ex = getExercise(exerciseId, settings);
      const { suggestion, unavailable } = workoutCoaching(index, ex, pe.reps, settings, returnPlan);
      const pr = getPR(index, exerciseId);
      return {
        slot,
        name: resolveExerciseName(exerciseId, settings),
        suggestion,
        unavailable,
        restricted: ex?.equipment === "kettlebell" && Boolean(settings.kettlebellInventory?.length),
        isPRAttempt: !!(suggestion && pr && suggestion.weightKg > pr.weightKg && suggestion.action === "increase"),
      };
    });
  }, [day, plan, index, logs, settings, returnPlan]);

  const stats = useMemo(() => consistencyStats(logs), [logs]);
  const weekCount = useMemo(() => thisWeekWorkouts(logs), [logs]);
  const recent = logs.slice(-3).reverse();

  const todaySlot = slotForDate(plan, new Date());
  const trainedToday = useMemo(() => trainedOn(logs, new Date()), [logs]);
  const incompleteOnlyToday = trainedToday && !trainedOn(logs.filter((log) => !log.completedEarly), new Date());
  const week = useMemo(() => weekOverview(plan, logs), [plan, logs]);
  // Streak of consecutive trained days ending yesterday, when it has hit the
  // plan's max back-to-back load; 0 otherwise.
  const recoveryStreak = useMemo(() => needsRecovery(plan, logs), [plan, logs]);

  // Cycle: period-day dots for the week strip (only when tracking + forecast on).
  const cycle = settings.cycle;
  const periodDots = useMemo(() => {
    if (!cycle?.enabled || !cycle.forecast) return undefined;
    return week.map((d) => isPeriodDay(cycle, d.date));
  }, [cycle, week]);

  // What the Today card should say: actual training beats the calendar —
  // both "already trained today" and "trained too many days in a row".
  const todayState: "done" | "rest" | "recovery" | "cardio" | "workout" = trainedToday
    ? "done"
    : todaySlot?.type === "rest"
      ? "rest"
      : todaySlot?.type === "cardio"
        ? "cardio"
        : recoveryStreak > 0
          ? "recovery"
          : "workout";

  const arrow = { increase: "↑", hold: "→", decrease: "↓", deload: "↓↓" } as const;
  const arrowColor = { increase: "var(--accent)", hold: "var(--text-2)", decrease: "var(--gold)", deload: "var(--red)" } as const;

  return (
    <div className="page">
      <div className="page-body" style={{ paddingTop: "calc(20px + env(safe-area-inset-top))" }}>

        {/* Greeting */}
        <div>
          <div style={{ fontSize: 13, color: "var(--text-2)" }}>
            {new Date().toLocaleDateString(locale, { weekday: "long", month: "long", day: "numeric" })}
          </div>
          <div style={{ fontSize: 24, fontWeight: 800 }}>{t(greetingKey())}</div>
        </div>

        {!session && <ProfileSection reminder />}

        {/* Resume banner */}
        {session && (
          <Card className="tappable" onClick={onResume}>
            <div className="row">
              <div>
                <div style={{ fontWeight: 700, color: "var(--accent)" }}>{t("home.in_progress")}</div>
                {sessionRecovered && (
                  <div style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}>{t("home.recovered")}</div>
                )}
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Button small variant="primary" onClick={(e) => { e.stopPropagation(); onResume(); }}>
                  {t("home.resume")}
                </Button>
                {sessionRecovered && (
                  <Button small onClick={(e) => { e.stopPropagation(); dispatch({ type: "discardSession" }); }}>
                    {t("home.discard_draft")}
                  </Button>
                )}
              </div>
            </div>
          </Card>
        )}

        {/* This week's schedule */}
        {plan && todaySlot !== null && <WeekStrip week={week} locale={locale} periodDots={periodDots} />}

        {/* Cycle status (opt-in) */}
        {cycle?.enabled && <CycleCard />}

        {returnPlan && (
          <Card title={t("return.title")}>
            <div style={{ fontSize: 13, color: "var(--text-2)", lineHeight: 1.45 }}>
              {t("return.summary", {
                days: returnPlan.daysAway,
                percent: returnPlan.reductionPercent,
              })}
            </div>
          </Card>
        )}

        {/* Today: workout, rest, cardio, or already trained */}
        {plan && day && todayState !== "workout" && (
          <Card>
            <div style={{ textAlign: "center", padding: "6px 0 2px" }}>
              {todayState === "done" ? (
                <div style={{
                  width: 46, height: 46, borderRadius: "50%", margin: "0 auto 10px",
                  background: "var(--accent-soft)", border: "2px solid var(--accent)",
                  display: "flex", alignItems: "center", justifyContent: "center", color: "var(--accent)",
                }}>
                  <IconCheck size={22} />
                </div>
              ) : (
                <div style={{ fontSize: 34, marginBottom: 6 }}>
                  {todayState === "cardio" ? "🏃" : "🌙"}
                </div>
              )}
              <div style={{ fontSize: 18, fontWeight: 800 }}>
                {todayState === "done" ? t(incompleteOnlyToday ? "home.incomplete_today" : "home.done_today") : todayState === "cardio" ? t("home.cardio_day") : t("home.rest_day")}
              </div>
              <div style={{ fontSize: 13, color: "var(--text-2)", marginTop: 4 }}>
                {todayState === "done"
                  ? t(incompleteOnlyToday ? "home.incomplete_hint" : "home.done_hint")
                  : todayState === "cardio"
                    ? t("home.cardio_hint")
                    : todayState === "recovery"
                      ? t("home.recovery_hint", { count: recoveryStreak })
                      : t("home.rest_hint")}
              </div>
            </div>
            <div className="row" style={{
              marginTop: 14, padding: "10px 12px", background: "var(--surface-2)",
              borderRadius: 10, fontSize: 13,
            }}>
              <span style={{ color: "var(--text-2)" }}>{t("home.next_up")}</span>
              <span style={{ fontWeight: 600 }}>
                {localize(day.name, lang)} · {t("common.exercises", { count: day.exercises.length })}
              </span>
            </div>
            {!session && (
              <Button block variant="ghost" small style={{ marginTop: 8, color: "var(--text-2)" }} onClick={() => onStart(dayIdx)}>
                {t("home.train_anyway")}
              </Button>
            )}
          </Card>
        )}

        {/* Today's workout */}
        {plan && day && todayState === "workout" && (
          <Card
            title={
              <div className="row">
                <span>{t("home.today")} · {localize(day.name, lang)}</span>
                <Chip>{t("home.est_mins", { mins: plan.estimatedMins })}</Chip>
              </div>
            }
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 6, marginBottom: 14 }}>
              {day.exercises.slice(0, 4).map((pe) => (
                <div key={pe.exerciseId} className="row" style={{ fontSize: 13 }}>
                  <span>{resolveExerciseName(pe.exerciseId, settings)}</span>
                  <span style={{ color: "var(--text-2)" }}>{pe.sets} × {pe.reps}</span>
                </div>
              ))}
              {day.exercises.length > 4 && (
                <div style={{ fontSize: 12, color: "var(--text-3)" }}>
                  +{day.exercises.length - 4} {t("common.exercises.other", { count: day.exercises.length - 4 }).replace(/^\d+\s*/, "")}
                </div>
              )}
            </div>
            {!session && (
              <Button block variant="primary" onClick={() => onStart(dayIdx)}>
                {t("home.start")}
              </Button>
            )}
            {plan.days.length > 1 && (
              <Button block variant="ghost" small style={{ marginTop: 6, color: "var(--text-2)" }} onClick={() => setDayPicker(true)}>
                {t("home.switch_day")}
              </Button>
            )}
          </Card>
        )}

        {/* Coach's notes */}
        {day && coach.length > 0 && logs.length > 0 && (
          <Card title={t("home.coach")}>
            <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
              {coach.map((c) => (
                <div key={c.slot} className="row" style={{ fontSize: 13, alignItems: "flex-start" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600 }}>{c.name}</div>
                    <div style={{ fontSize: 12, color: "var(--text-2)" }}>
                      {c.suggestion
                        ? t(c.suggestion.reasonKey, c.suggestion.reasonVars)
                        : t(c.unavailable ? "inventory.unavailable" : "home.no_history")}
                    </div>
                  </div>
                  {c.suggestion && (
                    <div style={{ textAlign: "right", flexShrink: 0 }}>
                      <span style={{ fontWeight: 700, color: arrowColor[c.suggestion.action] }}>
                        {arrow[c.suggestion.action]} {(c.restricted ? displayInventoryWeight : displayWeight)(c.suggestion.weightKg, unit)} {unit}
                      </span>
                      {c.isPRAttempt && <div><Chip tone="gold">{t("coach.pr_attempt")}</Chip></div>}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
        {logs.length === 0 && (
          <Card>
            <EmptyState>{t("home.coach_first")}</EmptyState>
          </Card>
        )}

        {/* Stats */}
        <StatRow>
          <StatCard value={weekCount} label={t("home.this_week")} />
          <StatCard accent value={<span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>{stats.weekStreak}<IconFlame size={16} /></span>} label={t("home.streak")} />
          <StatCard value={stats.totalWorkouts} label={t("home.total")} />
        </StatRow>

        {/* Recent workouts */}
        <div>
          <div className="card-title" style={{ marginBottom: 8 }}>{t("home.recent")}</div>
          {recent.length === 0 ? (
            <Card><EmptyState>{t("home.no_recent")}</EmptyState></Card>
          ) : (
            <div className="fade-list">
              {recent.map((log) => {
                const d = parseDate(log.completedAt);
                return (
                  <Card key={log.id}>
                    <div className="row">
                      <div>
                        <div style={{ fontSize: 14, fontWeight: 600 }}>{log.dayName}</div>
                        <div style={{ fontSize: 12, color: "var(--text-2)", marginTop: 2 }}>
                          {d?.toLocaleDateString(locale, { weekday: "short", month: "short", day: "numeric" })}
                          {" · "}{t("common.exercises", { count: log.exercises.filter((ex) => ex.sets.some((set) => set.completed)).length })}
                        </div>
                      </div>
                      <span style={{ fontSize: 13, color: "var(--text-2)" }}>
                        {log.durationSecs ? `${Math.round(log.durationSecs / 60)} ${t("common.min")}` : ""}
                      </span>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Day picker */}
      {dayPicker && plan && (
        <Sheet onClose={() => setDayPicker(false)}>
          <div className="card-title" style={{ marginBottom: 12 }}>{t("home.switch_day")}</div>
          <div className="fade-list">
            {plan.days.map((d, i) => (
              <Button key={d.id} block
                variant={i === dayIdx ? "primary" : "default"}
                onClick={() => {
                  setDayPicker(false);
                  onStart(i);
                }}
              >
                {localize(d.name, lang)}
                <span style={{ fontWeight: 400, fontSize: 13 }}>
                  · {t("common.exercises", { count: d.exercises.length })}
                </span>
              </Button>
            ))}
          </div>
        </Sheet>
      )}
    </div>
  );
}
