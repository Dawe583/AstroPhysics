import { useId, useState } from "react";
import { ArrowUp, ChevronLeft, ChevronRight } from "lucide-react";
import { CatalogueTable } from "@/components/ui/CatalogueTable";
import fold from "@/data/trappist1-b-fold.json";
import { useI18n } from "@/lib/i18n/store";

const { offsets_min, depths_pct, errors_pct } = fold.epoch_scan;
const trialCount = offsets_min.length;
const pageSize = 16;

type TrialsProps = {
  sample: number;
  onSelect: (index: number) => void;
  onBack: () => void;
};

export function EpochTrials(props: TrialsProps) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <details className="obs-details epoch-trials" onToggle={e => setOpen(e.currentTarget.open)}>
      <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
      {open && <TrialPage {...props} />}
    </details>
  );
}

function TrialPage({ sample, onSelect, onBack }: TrialsProps) {
  const en = useI18n(state => state.language === "en");
  const field = useId();
  const [draft, setDraft] = useState("");
  const [invalid, setInvalid] = useState(false);
  const [reading, setReading] = useState(false);
  const first = sample - sample % pageSize;
  const last = Math.min(first + pageSize, trialCount);
  const trial = en ? "Trial" : "Posun";
  const label = en ? "Epoch scan trials" : "Zkoušené posuny epochy";
  const number = (n: number, precision: number) => n.toFixed(precision).replace(".", en ? "." : ",");
  const signed = (n: number, precision: number) => (n < 0 ? "−" : "+") + number(Math.abs(n), precision);

  return (
    <div onFocus={() => setReading(true)} onBlur={event => {
      if (!event.currentTarget.contains(event.relatedTarget)) setReading(false);
    }}>
      <p className="trial-note">{en
        ? "Each trial tests a timing offset on one light curve, not a separate transit. See the 0 min result above."
        : "Na jedné světelné křivce zkoušíme různé posuny času. Nejde o jednotlivé tranzity. Výsledek pro 0 min je výše."}</p>
      <div className="trial-current">
        {/* The range itself already announces selection when the reader is not focused. */}
        <p role="status" aria-live={reading ? "polite" : "off"} aria-atomic="true">
          <strong>{trial} {sample + 1} / {trialCount}</strong>
          <span>{signed(offsets_min[sample], 5)} min</span>
          <span>{signed(depths_pct[sample], 6)} ±&nbsp;{number(errors_pct[sample], 6)}&nbsp;%</span>
        </p>
        <button type="button" onClick={onBack}>
          <ArrowUp size={16} aria-hidden="true" />{en ? "Back to chart" : "Zpět ke grafu"}
        </button>
      </div>
      <div className="trial-nav">
        <form onSubmit={event => {
          event.preventDefault();
          const raw = draft.trim();
          const value = Number(raw);
          if (!/^\d+$/.test(raw) || value < 1 || value > trialCount) {
            setInvalid(true);
            return;
          }
          onSelect(value - 1);
          setDraft("");
          setInvalid(false);
        }}>
          <label htmlFor={field}>{en ? "Trial number" : "Číslo posunu"}</label>
          <input id={field} inputMode="numeric" autoComplete="off" placeholder={`1–${trialCount}`}
            value={draft} aria-invalid={invalid} aria-describedby={invalid ? field + "-error" : undefined}
            onChange={event => { setDraft(event.currentTarget.value); setInvalid(false); }} />
          <button type="submit">{en ? "Go" : "Přejít"}</button>
          {invalid && <p id={field + "-error"} role="alert">
            {en ? "Enter a whole number from 1 to " : "Zadej celé číslo od 1 do "}{trialCount}.
          </p>}
        </form>
        <div className="trial-pages" role="group" aria-label={en ? "Trial pages" : "Stránky posunů"}>
          <button type="button" aria-label={en ? "Previous trials" : "Předchozí posuny"}
            aria-disabled={!first} onClick={() => { if (first) onSelect(sample - pageSize); }}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span>{first + 1}–{last}</span>
          <button type="button" aria-label={en ? "Next trials" : "Další posuny"}
            aria-disabled={last === trialCount} onClick={() => {
              if (last < trialCount) onSelect(Math.min(sample + pageSize, trialCount - 1));
            }}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <CatalogueTable label={label}>
        <table className="obs-table">
          <caption className="sr-only">{en
            ? "Select a trial number to move the chart cursor. Errors are statistical only."
            : "Výběr čísla posune kurzor grafu. Chyby jsou pouze statistické."}</caption>
          <thead>
            <tr>
              <th scope="col">{en ? "Trial" : "Číslo"}</th>
              <th scope="col">{en ? "Offset" : "Posun"} (min)</th>
              <th scope="col">{en ? "Flux change" : "Změna toku"} (%)</th>
              <th scope="col" aria-label={en ? "Statistical error (%)" : "Statistická chyba (%)"}>{en ? "Error" : "Chyba"} (%)</th>
            </tr>
          </thead>
          <tbody>
            {offsets_min.slice(first, last).map((offset, i) => {
              const index = first + i;
              return (
                <tr key={index}>
                  <th scope="row">
                    <button className="obs-row-btn" type="button" aria-label={`${trial} ${index + 1}`}
                      aria-pressed={sample === index} onClick={() => onSelect(index)}>{index + 1}</button>
                  </th>
                  <td>{signed(offset, 5)}</td>
                  <td>{signed(depths_pct[index], 6)}</td>
                  <td>{number(errors_pct[index], 6)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CatalogueTable>
    </div>
  );
}
