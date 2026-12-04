import { useState } from "react";
import { useApp } from "../store/appState";
import { displayInventoryWeight, parseWeightInput } from "../lib/units";
import { validBellQuantity, validBellWeight } from "../store/profile";
import { useLang } from "../i18n";
import { Button, Card, Input } from "../ui/kit";

export default function KettlebellInventorySection() {
  const { state, dispatch } = useApp();
  const { t } = useLang();
  const { unit, kettlebellInventory } = state.settings;
  const [editing, setEditing] = useState<number>();
  const [weight, setWeight] = useState<string>();
  const [quantity, setQuantity] = useState("1");
  const entries = kettlebellInventory ?? [];
  const kg = weight === undefined ? editing : parseWeightInput(weight, unit);
  const count = Number(quantity);
  const valid = validBellWeight(kg) && validBellQuantity(count);
  const showWeight = (value: number) => String(displayInventoryWeight(value, unit));
  const save = (next: typeof entries) =>
    dispatch({ type: "settings", patch: { kettlebellInventory: next.length ? next : undefined } });
  const reset = () => {
    setEditing(undefined);
    setWeight(undefined);
    setQuantity("1");
  };

  return (
    <Card title={t("inventory.title")} subtitle={t("inventory.description")}>
      <div className="settings-fields">
        {entries.map((entry) => (
          <div className="inventory-entry" key={entry.weightKg}>
            <span>{showWeight(entry.weightKg)} {unit} × {entry.quantity}</span>
            <Button small variant="ghost" onClick={() => {
              setEditing(entry.weightKg);
              setWeight(undefined);
              setQuantity(String(entry.quantity));
            }}>{t("common.edit")}</Button>
            <Button small variant="ghost" onClick={() => {
              save(entries.filter((other) => other !== entry));
              if (editing === entry.weightKg) reset();
            }}>{t("inventory.remove")}</Button>
          </div>
        ))}
        <label>
          {t("inventory.weight", { unit })}
          <Input inputMode="decimal" value={weight ?? (editing === undefined ? "" : showWeight(editing))}
            onChange={(e) => setWeight(e.target.value)} />
        </label>
        <label>
          {t("inventory.quantity")}
          <Input type="number" inputMode="numeric" min="1" max="99" value={quantity}
            onChange={(e) => setQuantity(e.target.value)} />
        </label>
        <Button block disabled={!valid} onClick={() => {
          if (!validBellWeight(kg) || !validBellQuantity(count)) return;
          const remaining = entries.filter((entry) => entry.weightKg !== editing && Math.abs(entry.weightKg - kg) > 1e-8);
          save([...remaining, { weightKg: kg, quantity: count }].sort((a, b) => a.weightKg - b.weightKg));
          reset();
        }}>{t(editing === undefined ? "inventory.add" : "common.save")}</Button>
        {editing !== undefined && <Button block variant="ghost" onClick={reset}>{t("common.cancel")}</Button>}
      </div>
    </Card>
  );
}
