import { useState } from "react";
import { useApp } from "../store/appState";
import { fromKg, parseWeightInput } from "../lib/units";
import { Button, Card } from "../ui/kit";

export default function KettlebellInventorySection() {
  const { state, dispatch } = useApp();
  const { unit, lang, kettlebellInventory } = state.settings;
  const tr = (en: string, de: string) => lang === "de" ? de : en;
  const [weight, setWeight] = useState("");
  const [quantity, setQuantity] = useState("1");
  const entries = kettlebellInventory ?? [];
  const kg = parseWeightInput(weight, unit);
  const count = Number(quantity);
  const valid = kg !== null && kg <= 200 && Number.isInteger(count) && count >= 1 && count <= 99;
  const save = (next: typeof entries) => dispatch({ type: "settings", patch: { kettlebellInventory: next.length ? next : undefined } });
  return <Card title={tr("Kettlebell inventory", "Kettlebell-Bestand")}>
    <p>{tr("Optional. Enter each available weight and the number of bells you own. Adding an existing weight replaces its quantity.", "Optional. Gib jedes verfügbare Gewicht und die Anzahl ein. Ein vorhandenes Gewicht wird aktualisiert.")}</p>
    {entries.map((entry, i) => <div className="row" key={i}>
      <span>{Number(fromKg(entry.weightKg, unit).toFixed(2))} {unit} × {entry.quantity}</span>
      <Button small variant="ghost" onClick={() => save(entries.filter((_, j) => i !== j))}>{tr("Remove", "Entfernen")}</Button>
    </div>)}
    <label>{tr("Weight", "Gewicht")} ({unit}) <input type="text" inputMode="decimal" value={weight} onChange={e => setWeight(e.target.value)} /></label>
    <label>{tr("Quantity", "Anzahl")} <input type="number" min="1" max="99" value={quantity} onChange={e => setQuantity(e.target.value)} /></label>
    <Button block disabled={!valid} onClick={() => {
      if (!valid || kg === null) return;
      save([...entries.filter(e => Math.abs(e.weightKg - kg) > 0.0001), { weightKg: kg, quantity: count }].sort((a,b) => a.weightKg-b.weightKg));
      setWeight(""); setQuantity("1");
    }}>{tr("Save kettlebell", "Kettlebell speichern")}</Button>
  </Card>;
}
