import { useEffect, useId, useState, type ReactNode } from "react";
import { FloppyDisk, Check } from "@/lib/icons";
import { useDashboard } from "@/store";
import { NeuCard } from "@/components/ui/NeuCard";
import { useI18n } from "@/lib/i18n/store";
import { MathFormula } from "@/components/ui/MathFormula";
import type { CalculationResult } from "./calculation";

interface CalcCardProps {
  title: string;
  formula: string;
  explanation: string;
  model: string;
  result: CalculationResult;
  children: ReactNode;
}

export default function CalcCard({ title, formula, explanation, model, result, children }: CalcCardProps) {
  const { t } = useI18n();
  const addNote = useDashboard((s) => s.addNote);
  const outputId = useId();
  const [lastSaved, setLastSaved] = useState<CalculationResult | null>(null);
  const saved = lastSaved === result;

  useEffect(() => {
    if (!lastSaved) return;
    const timer = setTimeout(() => setLastSaved(null), 2000);
    return () => clearTimeout(timer);
  }, [lastSaved]);

  const save = () => {
    if (!result.ok || saved) return;
    addNote({
      id: `lab-${crypto.randomUUID()}`,
      title: `Lab: ${title}`,
      content: [
        `$${formula}$`,
        `${t("Vstupy")}: ${result.note}`,
        `${t("Výsledek (zaokrouhleno)")}: ${result.text}`,
        `${t("Předpoklady modelu")}: ${t(model)}`,
      ].join("\n\n"),
      date: new Date().toISOString(),
      tags: ["laboratoř"],
      pinned: false,
    });
    setLastSaved(result);
  };

  return (
    <NeuCard className="calc-card">
      <h3>{title}</h3>
      <MathFormula tex={formula} display className="text-xs" label={t("Vzorec: {title}", { title })} />
      <p className="calc-caption">{t(explanation)}</p>
      <div className="calc-inputs">{children}</div>
      <p id={outputId} className="calc-result" aria-live="polite" aria-atomic="true">
        {result.ok ? result.text : t(result.message)}
      </p>
      <button onClick={save} type="button" className="nm-btn nm-btn-ghost calc-save"
        disabled={!result.ok} aria-disabled={saved || undefined} aria-describedby={outputId}>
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
