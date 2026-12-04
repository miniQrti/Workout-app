import { useState } from "react";
import { useApp } from "../store/appState";
import { latestWeight, validAge, validBodyWeight, validHeight, weightCheckDue } from "../store/profile";
import { parseWeightInput, fromKg } from "../lib/units";
import type { Unit } from "../types";
import { localeOf, useLang } from "../i18n";
import { Button, Card, Input } from "../ui/kit";

export default function ProfileSection({ reminder = false }: { reminder?: boolean }) {
  const { state, dispatch } = useApp();
  const { t, lang } = useLang();
  const { profile, profileUnit, unit: workoutUnit } = state.settings;
  const unit = profileUnit ?? (lang === "de" ? "kg" : workoutUnit);
  const current = profile ?? { weights: [] };
  const last = latestWeight(profile);
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState(String(profile?.age ?? ""));
  const [height, setHeight] = useState("");
  const [heightEdited, setHeightEdited] = useState(false);
  const inches = unit === "lb";
  const heightValue = heightEdited ? height : profile?.heightCm === undefined
    ? "" : String(Number((profile.heightCm / (inches ? 2.54 : 1)).toFixed(2)));
  const heightCm = heightEdited
    ? height.trim() ? Number(height.replace(",", ".")) * (inches ? 2.54 : 1) : undefined
    : profile?.heightCm;
  const kg = parseWeightInput(weight, unit);
  const ageYears = age ? Number(age) : undefined;
  const validDetails = (ageYears === undefined || validAge(ageYears)) &&
    (heightCm === undefined || validHeight(heightCm));
  const formatWeight = (weightKg: number) =>
    `${fromKg(weightKg, unit).toLocaleString(localeOf(lang), { maximumFractionDigits: 2 })} ${unit}`;

  function changeUnit(nextUnit: Unit) {
    if (nextUnit === unit) return;
    if (kg !== null) setWeight(String(Number(fromKg(kg, nextUnit).toPrecision(12))));
    if (heightEdited && heightCm !== undefined && Number.isFinite(heightCm)) {
      setHeight(String(Number((heightCm / (nextUnit === "lb" ? 2.54 : 1)).toPrecision(12))));
    }
    dispatch({ type: "settings", patch: { profileUnit: nextUnit } });
  }

  if (reminder && !weightCheckDue(profile)) return null;
  return (
    <Card
      title={t(reminder ? "profile.check_in" : "profile.title")}
      subtitle={reminder ? undefined : t("profile.optional")}
    >
      <div className="settings-fields">
        <label>
          {t("profile.units")}
          <select className="select" value={unit} onChange={(e) => changeUnit(e.target.value as Unit)}>
            <option value="kg">{reminder ? "kg" : "cm / kg"}</option>
            <option value="lb">{reminder ? "lb" : "in / lb"}</option>
          </select>
        </label>
        {!reminder && (
          <>
            <label>
              {t("profile.age")}
              <Input type="number" inputMode="numeric" min="1" max="120" value={age}
                onChange={(e) => setAge(e.target.value)} />
            </label>
            <label>
              {t(inches ? "profile.height_in" : "profile.height_cm")}
              <Input inputMode="decimal" value={heightValue} onChange={(e) => {
                setHeight(e.target.value);
                setHeightEdited(true);
              }} />
            </label>
            <Button block disabled={!validDetails} onClick={() => {
              dispatch({ type: "settings", patch: { profile: { ...current, age: ageYears, heightCm } } });
              setHeightEdited(false);
            }}>{t("profile.save")}</Button>
          </>
        )}
        {last && <div>{t("profile.latest", { weight: formatWeight(last.weightKg) })}</div>}
        <label>
          {t("profile.weight", { unit })}
          <Input inputMode="decimal" value={weight} onChange={(e) => setWeight(e.target.value)} />
        </label>
        <Button block disabled={!validBodyWeight(kg)} onClick={() => {
          if (!validBodyWeight(kg)) return;
          const weights = [...current.weights, { weightKg: kg, measuredAt: new Date().toISOString() }];
          dispatch({ type: "settings", patch: { profile: { ...current, weights } } });
          setWeight("");
        }}>{t("profile.save_weight")}</Button>
        {reminder ? (
          <Button block variant="ghost" onClick={() =>
            dispatch({ type: "settings", patch: { profile: { ...current, reminderSkippedAt: new Date().toISOString() } } })
          }>{t("profile.skip")}</Button>
        ) : current.weights.length > 0 && (
          <details>
            <summary>{t("profile.history")}</summary>
            {[...current.weights].reverse().map((entry, index) => (
              <div key={index}>{new Date(entry.measuredAt).toLocaleDateString(localeOf(lang))} · {formatWeight(entry.weightKg)}</div>
            ))}
          </details>
        )}
      </div>
    </Card>
  );
}
