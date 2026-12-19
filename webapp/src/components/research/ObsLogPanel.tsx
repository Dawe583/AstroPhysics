import { memo, useId, useLayoutEffect, useRef, useState } from "react";
import { useDashboard } from "@/store";
import { NeuCard, NeuButton, NeuInput, NeuBadge, EmptyState } from "@/components/ui";
import { FloppyDisk, Trash, Crosshair } from "@/lib/icons";
import type { Observation, ObsResult } from "@/lib/research/types";
import { format, parseISO } from "date-fns";
import { useI18n } from "@/lib/i18n/store";
import { dateLocaleFor } from "@/lib/utils";

type DateLocale = ReturnType<typeof dateLocaleFor>;

const results: ObsResult[] = ["úspěch", "částečně", "neúspěch"];
const tone: Record<ObsResult, "green" | "orange" | "red"> = { "úspěch": "green", "částečně": "orange", "neúspěch": "red" };

export type ObservationDraft = Omit<Observation, "id" | "note"> & { note: string };

function emptyDraft(date: string): ObservationDraft {
  return { date, object: "", telescope: "", conditions: "", result: "úspěch", note: "" };
}

interface ObsLogPanelProps {
  draft?: ObservationDraft;
  onChange: (draft: ObservationDraft) => void;
}

function ObsLogPanelInner({ draft, onChange }: ObsLogPanelProps) {
  const obs = useDashboard((s) => s.observations);
  const addObs = useDashboard((s) => s.addObservation);
  const deleteObs = useDashboard((s) => s.deleteObservation);
  const { t, language } = useI18n();
  const dateLocale = dateLocaleFor(language);

  const [initial] = useState(() => emptyDraft(new Date().toISOString().slice(0, 10)));
  const current = draft ?? initial;
  const { date, object, telescope, conditions, result, note } = current;
  const patch = (update: Partial<ObservationDraft>) => onChange({ ...current, ...update });

  const sorted = [...obs].sort((a, b) => b.date.localeCompare(a.date));

  const idCounts = new Map<string, number>();
  for (const { id } of obs) idCounts.set(id, (idCounts.get(id) ?? 0) + 1);
  const warningPrefix = useId();
  const dateInput = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const focusPosition = useRef<number | null>(null);

  useLayoutEffect(() => {
    const position = focusPosition.current;
    if (position === null) return;
    focusPosition.current = null;
    const headings = list.current?.querySelectorAll("h3");
    (headings?.[position] ?? headings?.[position - 1] ?? dateInput.current)?.focus();
  }, [obs]);

  const remove = (id: string, label: string, position: number) => {
    if (idCounts.get(id) !== 1 || !window.confirm(label + "?")) return;
    // A restore may have replaced the confirmed visit. Never delete by position.
    if (useDashboard.getState().observations !== obs) return;
    focusPosition.current = position;
    deleteObs(id);
  };

  const save = () => {
    if (!object.trim()) { alert(t("Vyplň pozorovaný objekt")); return; }
    addObs({
      id: crypto.randomUUID(), date, object: object.trim(),
      telescope: telescope.trim() || "—", conditions: conditions.trim() || "—",
      result, note: note.trim() || undefined,
    });
    onChange(emptyDraft(date));
  };

  return (
    <div>
      <h2 className="sr-only">{t("Pozorování")}</h2>
      <NeuCard variant="raised-lg" className="mb-6 p-6">
        <div className="grid gap-3 md:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs text-[var(--nm-muted)]">
            {t("Datum")}
            <input ref={dateInput} type="date" value={date} onChange={(e) => patch({ date: e.target.value })} className="nm-input px-3 py-2 text-sm" />
          </label>
          <NeuInput placeholder={t("Objekt * (např. M31, δ Cephei)")} ariaLabel={t("Pozorovaný objekt")} value={object} onChange={(object) => patch({ object })} />
          <NeuInput placeholder={t("Dalekohled (např. Newton 150/750)")} ariaLabel={t("Dalekohled")} value={telescope} onChange={(telescope) => patch({ telescope })} />
          <NeuInput placeholder={t("Podmínky (seeing, oblačnost, Měsíc…)")} ariaLabel={t("Podmínky")} value={conditions} onChange={(conditions) => patch({ conditions })} />
        </div>
        <textarea aria-label={t("Výsledek nebo poznámka k pozorování")} value={note} onChange={(e) => patch({ note: e.target.value })} rows={2}
          placeholder={t("Výsledek / poznámka…")} className="nm-input p-4 w-full resize-none mt-3" />
        <div className="flex flex-wrap items-center gap-2 mt-3">
          <div className="flex flex-wrap gap-2" role="group" aria-label={t("Výsledek pozorování")}>
          {results.map((r) => (
            <button key={r} type="button" onClick={() => patch({ result: r })} aria-pressed={result === r}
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
        <div ref={list} className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sorted.map((o, index) => {
            const shared = idCounts.get(o.id) !== 1;
            const warningId = shared ? `${warningPrefix}-${index}` : undefined;
            const night = safeFmt(o.date, dateLocale).trim() || t("Bez data");
            const action = t("Smazat záznam pozorování {object}", { object: o.object });
            const label = `${action} · ${night} · ${o.telescope} · #${index + 1}`;
            return (
              <NeuCard key={shared ? `shared:${index}` : `visit:${o.id}`} variant="raised" className="p-5 flex flex-col gap-1.5 [overflow-wrap:anywhere]">
                <div className="flex flex-wrap items-center gap-2">
                  <NeuBadge tone={tone[o.result]}>{t(o.result)}</NeuBadge>
                  <span className="text-xs text-[var(--nm-muted)]">{night} · #{index + 1}</span>
                  <button type="button" title={label} aria-label={label} disabled={shared} aria-describedby={warningId}
                    onClick={() => remove(o.id, label, index)}
                    className="nm-btn p-1.5 rounded-lg ml-auto disabled:opacity-50"><Trash size={13} weight="light" /></button>
                </div>
                <h3 tabIndex={-1} className="font-semibold">{o.object}</h3>
                <p className="text-xs text-[var(--nm-muted)]">{t("Dalekohled: {telescope} · Podmínky: {conditions}", { telescope: o.telescope, conditions: o.conditions })}</p>
                {shared && <p id={warningId} className="text-sm">{t("Tento záznam sdílí ID s jiným. Nelze ho bezpečně smazat samostatně.")}</p>}
                {o.note && <p className="text-sm whitespace-pre-wrap">{o.note}</p>}
              </NeuCard>
            );
          })}
        </div>
      )}
    </div>
  );
}

function safeFmt(iso: string, locale: DateLocale): string {
  try { return format(parseISO(iso.length === 10 ? iso + "T12:00:00" : iso), "PPP", { locale }); }
  catch { return iso; }

}

export default memo(ObsLogPanelInner);
