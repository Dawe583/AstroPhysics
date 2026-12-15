import { useState } from "react";
import { ArrowUp, Check, ChevronLeft, ChevronRight } from "lucide-react";
import { CatalogueTable } from "@/components/ui/CatalogueTable";
import { MathFormula } from "@/components/ui/MathFormula";
import fold from "@/data/trappist1-b-fold.json";
import { useI18n } from "@/lib/i18n/store";
import type { EpochSelection } from "./EpochInspector";

const { offsets_min: offsets, depths_pct: depths, errors_pct: errors } = fold.epoch_scan;
const block = 16;

export function EpochTable(props: EpochSelection) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <details className="obs-details" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
      {open && <TrialReader {...props} />}
    </details>
  );
}

function TrialReader({ sample, onSelect }: EpochSelection) {
  const en = useI18n(s => s.language === "en");
  const [invalid, setInvalid] = useState(false);
  const first = Math.floor(sample / block) * block;
  const end = Math.min(first + block, offsets.length);
  const trial = en ? "Trial" : "Vzorek";
  const label = en ? "Epoch scan trials" : "Vzorky skenu epochy";
  const number = (value: number, precision: number) => value.toFixed(precision).replace(".", en ? "." : ",");
  const signed = (value: number, precision: number) => (value < 0 ? "−" : "+") + number(Math.abs(value), precision);
  const select = (index: number) => {
    setInvalid(false);
    onSelect(index);
  };

  return (
    <div className="epoch-reader">
      <div className="epoch-selection">
        <p role="status" aria-atomic="true">
          <strong>{trial} {sample + 1} / {offsets.length}</strong>
          <span>{signed(offsets[sample], 5)} min</span>
          <span>{signed(depths[sample], 6)} ± {number(errors[sample], 6)} %</span>
        </p>
        <a href="#epoch-offset">
          {en ? "View on graph" : "Zobrazit v grafu"} <ArrowUp size={16} aria-hidden="true" />
        </a>
      </div>
      <div className="epoch-tools">
        <form onSubmit={event => {
          event.preventDefault();
          const form = event.currentTarget;
          const raw = String(new FormData(form).get("trial")).trim();
          const value = Number(raw);
          if (!/^\d+$/.test(raw) || value < 1 || value > offsets.length) {
            setInvalid(true);
            return;
          }
          select(value - 1);
          form.reset();
        }}>
          <label htmlFor="epoch-trial">{en ? "Trial number" : "Číslo vzorku"}</label>
          <input id="epoch-trial" name="trial" inputMode="numeric" autoComplete="off"
            placeholder={"1–" + offsets.length} aria-invalid={invalid}
            aria-describedby={invalid ? "epoch-error" : undefined} onChange={() => setInvalid(false)} />
          <button type="submit">{en ? "Select" : "Vybrat"}</button>
          {invalid && (
            <p id="epoch-error" role="alert">
              {en ? "Enter a whole number from 1 to " : "Zadej celé číslo od 1 do "}{offsets.length}.
            </p>
          )}
        </form>
        <div className="epoch-pages" role="group" aria-label={en ? "Browse trials" : "Listování vzorky"}>
          <button type="button" aria-label={en ? "Previous trials" : "Předchozí vzorky"}
            aria-disabled={first === 0} onClick={() => { if (first > 0) select(sample - block); }}>
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <span>{first + 1}–{end}</span>
          <button type="button" aria-label={en ? "Next trials" : "Další vzorky"}
            aria-disabled={end === offsets.length}
            onClick={() => { if (end < offsets.length) select(Math.min(sample + block, offsets.length - 1)); }}>
            <ChevronRight size={18} aria-hidden="true" />
          </button>
        </div>
      </div>
      <CatalogueTable label={label}>
        <table className="obs-table">
          <caption className="sr-only">{label}. {en ? "Select a trial to move the graph cursor." : "Výběr vzorku posune kurzor v grafu."}</caption>
          <thead>
            <tr>
              <th scope="col">{trial}</th>
              <th scope="col">{en ? "Offset" : "Posun"} <MathFormula tex="(\mathrm{min})" /></th>
              <th scope="col">{en ? "Flux change" : "Změna toku"} <MathFormula tex="(\%)" /></th>
              <th scope="col">
                <span className="epoch-error-long">{en ? "Statistical error" : "Statistická chyba"}</span>
                <span className="epoch-error-short" aria-hidden="true">{en ? "Error" : "Chyba"}</span>{" "}
                <MathFormula tex="(\%)" />
              </th>
            </tr>
          </thead>
          <tbody>
            {offsets.slice(first, end).map((offset, i) => {
              const index = first + i;
              return (
                <tr key={index}>
                  <th scope="row">
                    <button className="obs-row-btn" type="button" aria-pressed={index === sample}
                      aria-label={trial + " " + (index + 1)} onClick={() => select(index)}>
                      {index === sample && <Check size={15} aria-hidden="true" />}
                      {index + 1}
                    </button>
                  </th>
                  <td>{signed(offset, 5)}</td>
                  <td>{signed(depths[index], 6)}</td>
                  <td>{number(errors[index], 6)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </CatalogueTable>
    </div>
  );
}
