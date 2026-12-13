import { memo, useLayoutEffect, useRef, useState } from "react";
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
  const { t, language } = useI18n();
  const dateLocale = dateLocaleFor(language);

  const [date, setDate] = useState(todayStr());
  const [object, setObject] = useState("");
  const [telescope, setTelescope] = useState("");
  const [conditions, setConditions] = useState("");
  const [result, setResult] = useState<ObsResult>("úspěch");
  const [note, setNote] = useState("");

  const sorted = [...obs].sort((a, b) => b.date.localeCompare(a.date));
  // Older imports may contain duplicate IDs. The store deletes by ID, so
  // a single confirmation must never dispatch a key shared by two records.
  const duplicateWarning = t("Více záznamů má stejné ID. Smazáním by se odstranily všechny, proto je mazání vypnuté.");
  const idCounts = new Map<string, number>();
  for (const { id } of obs) idCounts.set(id, (idCounts.get(id) ?? 0) + 1);

  const dateInput = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const deletedIndex = useRef<number | null>(null);
  useLayoutEffect(() => {
    const index = deletedIndex.current;
    if (index === null) return;
    deletedIndex.current = null;
    // Focus a surviving heading, not another destructive button.
    const headings = list.current?.querySelectorAll("h3");
    (headings?.[index] ?? headings?.[index - 1] ?? dateInput.current)?.focus();
  }, [obs]);

  const save = () => {
    if (!object.trim()) { alert(t("Vyplň pozorovaný objekt")); return; }
    addObs({
      id: crypto.randomUUID(), date, object: object.trim(),
      telescope: telescope.trim() || "—", conditions: conditions.trim() || "—",
      result, note: note.trim() || undefined,
    });
    setObject(""); setTelescope(""); setConditions(""); setNote(""); setResult("úspěch");
  };

  return (
    <div>
      <h2 className="sr-only">{t("Pozorování")}</h2>
      <NeuCard variant="raised-lg" className="mb-6 p-6">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs text-[var(--nm-muted)]">
            {t("Datum")}
            <input ref={dateInput} type="date" value={date} onChange={(e) => setDate(e.target.value)} className="nm-input px-3 py-2 text-sm" />
          </label>
          <NeuInput placeholder={t("Objekt * (např. M31, δ Cephei)")} ariaLabel={t("Pozorovaný objekt")} value={object} onChange={setObject} />
          <NeuInput placeholder={t("Dalekohled (např. Newton 150/750)")} ariaLabel={t("Dalekohled")} value={telescope} onChange={setTelescope} />
          <NeuInput placeholder={t("Podmínky (seeing, oblačnost, Měsíc…)")} ariaLabel={t("Podmínky")} value={conditions} onChange={setConditions} />
        </div>
        <textarea aria-label={t("Výsledek nebo poznámka k pozorování")} value={note} onChange={(e) => setNote(e.target.value)} rows={2}
          placeholder={t("Výsledek / poznámka…")} className="nm-input p-4 w-full resize-none mt-3" />
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("Výsledek pozorování")}>
          {results.map((r) => (
            <button key={r} type="button" onClick={() => setResult(r)} aria-pressed={result === r}
              className={`nm-btn rounded-full px-4 py-1.5 text-xs font-semibold ${result === r ? "pressed text-[var(--nm-accent)]" : ""}`}>
              {t(r)}
            </button>
          ))}
          </div>
          <NeuButton variant="primary" icon={FloppyDisk} onClick={save} className="ml-auto">{t("Zapsat pozorování")}</NeuButton>
        </div>
      </NeuCard>

      {sorted.length === 0 ? (
        <EmptyState icon={Crosshair} text={t("Žádné záznamy pozorování. První zapiš výše.")} />
      ) : (
        <div ref={list} className="grid gap-4 md:grid-cols-2">
          {sorted.map((o, index) => {
            const sharedId = idCounts.get(o.id) !== 1;
            const day = safeFmt(o.date, dateLocale) || t("Bez data");
            const label = `${o.object} · ${day} · ${o.telescope} · #${index + 1}`;
            const action = t("Smazat záznam pozorování {object}", { object: label });
            return (
              <NeuCard key={JSON.stringify([o.id, sharedId ? index : null])} variant="raised" className="p-5 flex min-w-0 flex-col gap-1.5 [overflow-wrap:anywhere]">
                <div className="flex flex-wrap items-center gap-2">
                  <NeuBadge tone={tone[o.result]}>{t(o.result)}</NeuBadge>
                  <span className="text-xs text-[var(--nm-muted)]">{day} · #{index + 1}</span>
                  <button type="button" disabled={sharedId} aria-label={action}
                    aria-describedby={sharedId ? `obs-conflict-${index}` : undefined}
                    title={sharedId ? duplicateWarning : action}
                    onClick={() => {
                      if (sharedId || !window.confirm(action + "?")) return;
                      deletedIndex.current = index;
                      deleteObs(o.id);
                    }}
                    className="nm-btn ml-auto grid size-11 place-items-center rounded-lg disabled:opacity-50">
                    <Trash size={16} weight="light" aria-hidden="true" />
                  </button>
                </div>
                <h3 className="scroll-mt-24 font-semibold" tabIndex={-1} aria-label={label}>{o.object}</h3>
                <p className="text-xs text-[var(--nm-muted)]">{t("Dalekohled: {telescope} · Podmínky: {conditions}", { telescope: o.telescope, conditions: o.conditions })}</p>
                {o.note && <p className="text-sm whitespace-pre-wrap">{o.note}</p>}
                {sharedId && <p id={`obs-conflict-${index}`} className="text-sm">{duplicateWarning}</p>}
              </NeuCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

function safeFmt(iso: string, locale: DateLocale): string {
  try { return format(parseISO(iso.length === 10 ? iso + "T12:00:00" : iso), locale.code === "en-GB" ? "d MMMM yyyy" : "d. MMMM yyyy", { locale }); }
  catch { return iso; }

}

export default memo(ObsLogPanelInner);
