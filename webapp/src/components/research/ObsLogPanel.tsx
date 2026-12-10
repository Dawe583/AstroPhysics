import { memo, useState } from "react";
import { useDashboard } from "@/store";
import { NeuCard, NeuButton, NeuInput, NeuBadge, EmptyState } from "@/components/ui";
import { FloppyDisk, Trash, Crosshair } from "@/lib/icons";
import type { ObsResult } from "@/lib/research/types";
import { format, parseISO } from "date-fns";
import { useI18n } from "@/lib/i18n/store";
import { dateLocaleFor } from "@/lib/utils";

type DateLocale = ReturnType<typeof dateLocaleFor>;

const results: ObsResult[] = ["úspěch", "částečně", "neúspěch"];
const tone: Record<ObsResult, "green" | "orange" | "red"> = { "úspěch": "green", "částečně": "orange", "neúspěch": "red" };

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function ObsLogPanelInner() {
  const obs = useDashboard((s) => s.observations);
  const addObs = useDashboard((s) => s.addObservation);
  const deleteObs = useDashboard((s) => s.deleteObservation);
  const language = useI18n((s) => s.language);
  const dateLocale = dateLocaleFor(language);

  const [date, setDate] = useState(todayStr());
  const [object, setObject] = useState("");
  const [telescope, setTelescope] = useState("");
  const [conditions, setConditions] = useState("");
  const [result, setResult] = useState<ObsResult>("úspěch");
  const [note, setNote] = useState("");

  const sorted = [...obs].sort((a, b) => b.date.localeCompare(a.date));

  const save = () => {
    if (!object.trim()) { alert("Vyplň pozorovaný objekt"); return; }
    addObs({
      id: crypto.randomUUID(), date, object: object.trim(),
      telescope: telescope.trim() || "—", conditions: conditions.trim() || "—",
      result, note: note.trim() || undefined,
    });
    setObject(""); setTelescope(""); setConditions(""); setNote(""); setResult("úspěch");
  };

  return (
    <div>
      <h2 className="sr-only">Pozorování</h2>
      <NeuCard variant="raised-lg" className="mb-6 p-6">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs text-[var(--nm-muted)]">
            Datum
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="nm-input px-3 py-2 text-sm" />
          </label>
          <NeuInput placeholder="Objekt * (např. M31, δ Cephei)" ariaLabel="Pozorovaný objekt" value={object} onChange={setObject} />
          <NeuInput placeholder="Dalekohled (např. Newton 150/750)" ariaLabel="Dalekohled" value={telescope} onChange={setTelescope} />
          <NeuInput placeholder="Podmínky (seeing, oblačnost, Měsíc…)" ariaLabel="Podmínky" value={conditions} onChange={setConditions} />
        </div>
        <textarea aria-label="Výsledek nebo poznámka k pozorování" value={note} onChange={(e) => setNote(e.target.value)} rows={2}
          placeholder="Výsledek / poznámka…" className="nm-input p-4 w-full resize-none mt-3" />
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Výsledek pozorování">
          {results.map((r) => (
            <button key={r} type="button" onClick={() => setResult(r)} aria-pressed={result === r}
              className={`nm-btn rounded-full px-4 py-1.5 text-xs font-semibold ${result === r ? "pressed text-[var(--nm-accent)]" : ""}`}>
              {r}
            </button>
          ))}
          </div>
          <NeuButton variant="primary" icon={FloppyDisk} onClick={save} className="ml-auto">Zapsat pozorování</NeuButton>
        </div>
      </NeuCard>

      {sorted.length === 0 ? (
        <EmptyState icon={Crosshair} text="Žádné záznamy pozorování. První zapiš výše." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {sorted.map((o) => (
            <NeuCard key={o.id} variant="raised" className="p-5 flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <NeuBadge tone={tone[o.result]}>{o.result}</NeuBadge>
                <span className="text-xs text-[var(--nm-muted)]">{safeFmt(o.date, dateLocale)}</span>
                <button type="button" title="Smazat" aria-label={`Smazat záznam pozorování ${o.object}`} onClick={() => { if (window.confirm("Smazat záznam?")) deleteObs(o.id); }}
                  className="nm-btn p-1.5 rounded-lg ml-auto"><Trash size={13} weight="light" /></button>
              </div>
              <h3 className="font-semibold">{o.object}</h3>
              <p className="text-xs text-[var(--nm-muted)]">Dalekohled: {o.telescope} · Podmínky: {o.conditions}</p>
              {o.note && <p className="text-sm whitespace-pre-wrap">{o.note}</p>}
            </NeuCard>
          ))}
        </div>
      )}
    </div>
  );
}

function safeFmt(iso: string, locale: DateLocale): string {
  try { return format(parseISO(iso.length === 10 ? iso + "T12:00:00" : iso), "d. MMMM yyyy", { locale }); }
  catch { return iso; }

}

export default memo(ObsLogPanelInner);
