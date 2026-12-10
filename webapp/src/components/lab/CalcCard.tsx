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
  resultText?: string;
  noteText?: string;
  children: ReactNode;
}

export default function CalcCard({ title, formula, explanation, resultText, noteText, children }: CalcCardProps) {
  const { t } = useI18n();
  const addNote = useDashboard((s) => s.addNote);
  const [saved, setSaved] = useState(false);

  const save = () => {
    if (!resultText || resultText.startsWith("Chyba")) return;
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
    <NeuCard className="p-5 flex flex-col gap-3">
      <h3 className="display font-bold text-base">{title}</h3>
      <MathFormula tex={formula} display className="text-xs" label={t("Vzorec: {title}", { title })} />
      <p className="text-xs text-[var(--nm-muted)] leading-relaxed" lang="cs">{explanation}</p>
      <div className="flex flex-col gap-2.5">{children}</div>
      {resultText && (
        <p className="text-sm font-semibold text-[var(--nm-accent)]" aria-live="polite">{resultText}</p>
      )}
      <button onClick={save} className="nm-btn px-3 py-2 text-xs font-semibold flex items-center gap-2 self-start">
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
    <label className="flex flex-col gap-1 text-xs font-medium">
      <span className="text-[var(--nm-muted)]">{props.label}{props.unit ? ` [${props.unit}]` : ""}</span>
      <input
        type="number"
        value={props.value}
        min={props.min}
        step={props.step ?? "any"}
        placeholder={props.placeholder}
        onChange={(e) => props.onChange(e.target.value)}
        className="nm-inset rounded-lg px-3 py-2 text-sm bg-transparent"
      />
    </label>
  );
}
