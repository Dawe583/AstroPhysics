import { useState, type ReactNode } from "react";
import { FloppyDisk, Check } from "@/lib/icons";
import { useDashboard } from "@/store";
import { NeuCard } from "@/components/ui/NeuCard";
import { useI18n } from "@/lib/i18n/store";

import { MathFormula } from "@/components/ui/MathFormula";
interface CalcCardProps {
  title: string;
  formula: string;
  explanation: string;
  explanationLang?: "cs" | "en";
  resultText?: string;
  invalidResult?: boolean;
  noteText?: string;
  children: ReactNode;
}

export default function CalcCard({ title, formula, explanation, explanationLang = "cs", resultText, invalidResult = false, noteText, children }: CalcCardProps) {
  const { t } = useI18n();
  const addNote = useDashboard((s) => s.addNote);
  const [saved, setSaved] = useState(false);

  const canSave = !!resultText && !invalidResult && !resultText.startsWith("Chyba");
  const save = () => {
    if (!canSave) return;
    addNote({
      id: `lab-${Date.now()}`,
      title: `Lab: ${title}`,
      content: `$${formula}$\n${resultText ?? ""}\n${noteText ?? ""}`.trim(),
      date: new Date().toISOString(),
      tags: ["laboratoř"],
      pinned: false,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <NeuCard className="calc-card">
      <h3>{title}</h3>
      <MathFormula tex={formula} display className="text-xs" label={t("Vzorec: {title}", { title })} />
      <p className="calc-caption" lang={explanationLang}>{explanation}</p>
      <div className="calc-inputs">{children}</div>
      {resultText && (
        <p className="calc-result" aria-live="polite">{resultText}</p>
      )}
      <button onClick={save} type="button" className="nm-btn nm-btn-ghost calc-save" disabled={!canSave}>
        {saved ? <Check size={15} /> : <FloppyDisk size={15} />}
        {saved ? t("Uloženo do poznámek") : t("Uložit do poznámky")}
      </button>
    </NeuCard>
  );
}

export function NumField(props: {
  label: string; value: string; onChange: (v: string) => void;
  unit?: string; min?: number; step?: string; placeholder?: string;
}) {
  return (
    <label className="calc-field">
      <span className="text-[var(--nm-muted)]">{props.label}{props.unit ? ` [${props.unit}]` : ""}</span>
      <input
        type="number"
        value={props.value}
        min={props.min}
        step={props.step ?? "any"}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value)}
        className="nm-input px-3 py-2"
      />
    </label>
  );
}
