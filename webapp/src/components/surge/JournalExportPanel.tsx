import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard, NeuButton, NeuInput } from "@/components/ui";
import { bibKey, exportBibtex, downloadTextFile, printPage } from "@/lib/surge";
import type { BibEntry } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

export interface JournalExportDraft {
  title: string;
  authors: string;
  year: string;
  invalidYear: boolean;
  journal: string;
  list: BibEntry[];
}

interface JournalExportPanelProps {
  draft?: JournalExportDraft;
  onChange: (draft: JournalExportDraft) => void;
}

function JournalExportPanelInner({ draft, onChange }: JournalExportPanelProps) {
  const { t, language } = useI18n();
  const en = language === "en";
  const [initial] = useState<JournalExportDraft>(() => ({
    title: "Kinematika trpasličí galaxie", authors: "Novák, Jan", year: "2026", invalidYear: false, journal: "A&A",
    list: [{ key: "sagan1980", title: "Cosmos", authors: "Sagan, Carl", year: 1980, journal: "Random House" }],
  }));
  const current = draft ?? initial;
  const { title, authors, year, invalidYear, journal, list } = current;
  const patch = (update: Partial<JournalExportDraft>) => onChange({ ...current, ...update });
  const bib = useMemo(() => exportBibtex(list), [list]);
  const add = () => {
    const digits = year.trim();
    const y = /^\d+$/.test(digits) ? Number(digits) : NaN;
    if (!Number.isSafeInteger(y) || y < 1) {
      patch({ invalidYear: true });
      return;
    }
    patch({ list: [...list, { key: bibKey(authors, y), title, authors, year: y, journal }] });
  };
  return (
    <NeuCard className="p-6 surge-print-area">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">JOURNAL EXPORT</p>
      <h2 className="mt-1 text-xl font-extrabold">Podklady pro článek</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <NeuInput label="Název" value={title} onChange={(title) => patch({ title })} />
        <NeuInput label="Autoři" value={authors} onChange={(authors) => patch({ authors })} />
        <NeuInput
          label={en ? "Year" : "Rok"}
          value={year}
          onChange={(year) => patch({ year, invalidYear: false })}
          error={invalidYear ? (en
            ? "Enter a valid year using digits only, e.g. 2024."
            : "Zadej platný rok číslicemi, např. 2024.") : undefined}
        />
        <NeuInput label="Časopis" value={journal} onChange={(journal) => patch({ journal })} />
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <NeuButton onClick={add}>{en ? "Add entry" : "Přidat záznam"}</NeuButton>
        <NeuButton onClick={() => downloadTextFile("reference.bib", bib, "text/plain")}>Stáhnout .bib ({list.length})</NeuButton>
        <NeuButton onClick={printPage}>Tisk / PDF</NeuButton>
        <NeuButton onClick={() => patch({ list: [] })}>Vymazat</NeuButton>
      </div>
      {bib && <p className="mt-4 text-xs text-[var(--nm-muted)]">{t("Předvyplněný ukázkový záznam — před stažením .bib ho nahraď vlastními citacemi.")}</p>}
      <pre className="nm-inset mt-2 overflow-x-auto rounded-2xl p-4 text-xs mono">{bib || "Zatím žádné záznamy."}</pre>
      <style>{`@media print { body * { visibility: hidden; } .surge-print-area, .surge-print-area * { visibility: visible; } .surge-print-area { position: absolute; inset: 0; } }`}</style>
    </NeuCard>
  );

}

export const JournalExportPanel = memo(JournalExportPanelInner);
