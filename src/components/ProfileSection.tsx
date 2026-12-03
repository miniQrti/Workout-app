import { useState } from "react";
import { useApp } from "../store/appState";
import { latestWeight, weightCheckDue } from "../store/profile";
import { parseWeightInput, fromKg } from "../lib/units";
import { Button, Card } from "../ui/kit";

export default function ProfileSection({ reminder = false }: { reminder?: boolean }) {
  const { state, dispatch } = useApp();
  const { profile, unit, lang } = state.settings;
  const de = lang === "de";
  const tr = (en: string, german: string) => de ? german : en;
  const current = profile ?? { weights: [] };
  const last = latestWeight(profile);
  const [weight, setWeight] = useState("");
  const [age, setAge] = useState(String(profile?.age ?? ""));
  const [height, setHeight] = useState(String(profile?.heightCm ?? ""));
  const kg = parseWeightInput(weight, unit);
  const validWeight = kg !== null && kg >= 10 && kg <= 500;
  const validDetails = (!age || (Number.isInteger(Number(age)) && Number(age) >= 1 && Number(age) <= 120)) &&
    (!height || (Number(height) >= 30 && Number(height) <= 280));
  const saveWeight = () => {
    if (!validWeight || kg === null) return;
    dispatch({ type: "settings", patch: { profile: { ...current, weights: [...current.weights, { weightKg: kg, measuredAt: new Date().toISOString() }] } } });
    setWeight("");
  };
  if (reminder && !weightCheckDue(profile)) return null;
  return <Card title={reminder ? tr("Weekly weight check-in", "Wöchentliche Gewichtskontrolle") : tr("Personal profile", "Persönliches Profil")}>
    {!reminder && <>
      <p>{tr("Optional. Stored on this device and in your backups.", "Optional. Auf diesem Gerät und in deinen Sicherungen gespeichert.")}</p>
      <label>{tr("Age (years)", "Alter (Jahre)")} <input type="number" min="1" max="120" value={age} onChange={e => setAge(e.target.value)} /></label>
      <label>{tr("Height (cm)", "Größe (cm)")} <input type="number" min="30" max="280" value={height} onChange={e => setHeight(e.target.value)} /></label>
      <Button block disabled={!validDetails} onClick={() => dispatch({ type: "settings", patch: { profile: { ...current, age: age ? Number(age) : undefined, heightCm: height ? Number(height) : undefined } } })}>{tr("Save profile", "Profil speichern")}</Button>
    </>}
    {last && <p>{tr("Latest weight", "Letztes Gewicht")}: {fromKg(last.weightKg, unit).toFixed(1)} {unit}</p>}
    <label>{tr("Body weight", "Körpergewicht")} ({unit}) <input type="text" inputMode="decimal" value={weight} onChange={e => setWeight(e.target.value)} /></label>
    <Button block disabled={!validWeight} onClick={saveWeight}>{tr("Save weight", "Gewicht speichern")}</Button>
    {reminder ? <Button block variant="ghost" onClick={() => dispatch({ type: "settings", patch: { profile: { ...current, reminderSkippedAt: new Date().toISOString() } } })}>{tr("Skip for now", "Jetzt überspringen")}</Button> : <details><summary>{tr("Weight history", "Gewichtsverlauf")}</summary>{[...current.weights].reverse().map((w,i) => <div key={i}>{new Date(w.measuredAt).toLocaleDateString(lang)}: {fromKg(w.weightKg, unit).toFixed(1)} {unit}</div>)}</details>}
  </Card>;
}
