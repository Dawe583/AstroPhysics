import { useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { TableProperties } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import type { LabProjection } from "./labAxes";
import "@/styles/lab-curves.css";

type Props = {
  kind: "magnitude" | "radiance";
  plot: LabProjection;
  name: string;
  description: string;
  table: string;
  index: number;
  onSelect: (index: number) => void;
  values: (index: number) => [string, string];
  peak?: number;
};

const PAGE = 120;

export function LabPlot({ kind, plot, name, description, table, index, onSelect, values, peak }: Props) {
  const en = useI18n(s => s.language === "en");
  const hint = useId();
  const [expanded, setExpanded] = useState(false);
  const observed = kind === "magnitude";
  const { points, x, y } = plot;
  const last = points.length - 1;
  const selected = points[index];
  const wien = peak == null ? null : points[peak];
  const first = Math.floor(index / PAGE) * PAGE;
  const stop = Math.min(points.length, first + PAGE);
  const tablePort = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    // Keep the active row under the sticky heading without ever scrolling the page.
    const box = tablePort.current;
    const row = box?.querySelector("tr[aria-current]");
    if (!box || !row) return;
    const offset = row.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const header = box.querySelector("thead")?.getBoundingClientRect().height ?? 0;
    if (offset < header || offset + row.clientHeight > box.clientHeight) {
      box.scrollTop += offset - (box.clientHeight + header - row.clientHeight) / 2;
    }
  }, [expanded, index, stop]);
  const slider = observed ? (en ? "Observation" : "Pozorování") : (en ? "Radiance sample" : "Vzorek záření");
  const horizontal = observed ? (en ? "Time" : "Čas") : "λ";
  const vertical = observed ? (en ? "Magnitude" : "Magnituda") : "Bλ";
  const unitX = observed ? "" : " nm";
  const unitY = observed ? "mag" : "W·sr⁻¹·m⁻³";
  const number = (s: string) => s.replace(".", en ? "." : ",").replaceAll("-", "−");
  const [time, value] = values(index).map(number);
  const count = (index + 1) + " / " + points.length;
  // A zero-length subpath with a round cap draws one point per recorded pair.
  // Never connect a gap in measured data; only the sampled Planck model is a curve.
  const path = useMemo(() => points.map((p, i) =>
    (observed || i === 0 ? "M" : "L") + p.x + "," + p.y + (observed ? "l0,0" : "")
  ).join(""), [points, observed]);

  const onKey = (event: KeyboardEvent) => {
    const keys: Record<string, number> = {
      Home: 0, End: last, ArrowLeft: index - 1, ArrowRight: index + 1,
      PageDown: index + PAGE, PageUp: index - PAGE,
    };
    if (event.altKey || event.ctrlKey || event.metaKey || !Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    onSelect(Math.max(0, Math.min(last, keys[event.key])));
  };
  return (
    <figure className="lab-plot" data-series={kind}>
      <div className="lab-axes">
        <span>{y.origin != null ? "Δm" : vertical} [{unitY}]</span>
        <span>{x.origin != null ? "Δt" : horizontal}{observed ? (en ? " · input units" : " · jednotky vstupu") : " [nm]"}</span>
      </div>
      {(x.origin != null || y.origin != null) && <p className="lab-origin">
        {x.origin != null && <span>t₀ = {number(String(x.origin))}</span>}
        {y.origin != null && <span>m₀ = {number(String(y.origin))} mag</span>}
      </p>}
      <div className="lab-canvas" role={observed ? "application" : "img"} tabIndex={observed ? 0 : undefined}
        aria-label={name} aria-describedby={hint} onKeyDown={observed ? onKey : undefined}
        onPointerUp={event => {
          if (!event.isPrimary || event.button !== 0) return;
          const rect = event.currentTarget.getBoundingClientRect();
          let best = Infinity, chosen = 0;
          points.forEach((p, i) => {
            const dx = event.clientX - rect.left - rect.width * p.x / 100;
            const dy = event.clientY - rect.top - rect.height * p.y / 100;
            const d = dx * dx + (observed ? dy * dy : 0);
            if (d < best) { best = d; chosen = i; }
          });
          onSelect(chosen);
        }}>
        {y.ticks.map(t => <span key={t.at} className="lab-row" aria-hidden="true" style={{ top: t.at + "%" }}>
          <span>{observed ? number(t.label) : <>10<sup>{number(t.label)}</sup></>}</span>
        </span>)}
        {x.ticks.map(t => <span key={t.at} className="lab-column" aria-hidden="true"
          data-edge={t.at === 0 ? "start" : t.at === 100 ? "end" : undefined}
          data-minor={t.at !== 0 && t.at !== 50 && t.at !== 100}
          style={{ left: t.at + "%" }}><span className="lab-tick-x">{number(t.label)}</span></span>)}
        <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d={path} vectorEffect="non-scaling-stroke" fill="none" stroke="currentColor"
            strokeWidth={observed ? (last > 600 ? 2 : 5) : 2.25} strokeLinecap="round" />
        </svg>
        {wien && <i aria-hidden="true" className="lab-wien" style={{ left: wien.x + "%", top: wien.y + "%" }} />}
        <i aria-hidden="true" className="lab-guide" style={{ left: selected.x + "%" }} />
        <i aria-hidden="true" className="lab-probe" style={{ left: selected.x + "%", top: selected.y + "%" }} />
      </div>
      <dl className="lab-reading" aria-live={observed ? "polite" : "off"} aria-atomic="true">
        <div><dt>{slider}</dt><dd>{count}</dd></div>
        <div><dt>{horizontal}</dt><dd>{time}{unitX}</dd></div>
        <div><dt>{vertical}</dt><dd>{value} {unitY}</dd></div>
      </dl>
      <input type="range" min={1} max={points.length} step={1} value={index + 1}
        aria-label={slider} aria-valuetext={count + ", " + horizontal + " " + time + unitX + ", " + vertical + " " + value + " " + unitY}
        onChange={event => onSelect(event.currentTarget.valueAsNumber - 1)} />
      <figcaption>
        <p id={hint}>{description}</p>
        <details onToggle={event => setExpanded(event.currentTarget.open)}>
          <summary><TableProperties size={17} aria-hidden="true" />{en ? "Sample table" : "Tabulka vzorků"} · {points.length}</summary>
          {expanded && <>
            {points.length > PAGE && <div className="lab-pagination">
              <button type="button" disabled={!first} onClick={() => onSelect(first - PAGE)}>{en ? "Previous" : "Předchozí"}</button>
              <span aria-live="polite">{first + 1}–{stop}</span>
              <button type="button" disabled={stop === points.length} onClick={() => onSelect(stop)}>{en ? "Next" : "Další"}</button>
            </div>}
            <div className="ap-table-scroll" role="region" aria-label={table} data-local-scroll tabIndex={0} ref={tablePort}>
              <table className="obs-table" aria-label={table}>
                <thead><tr><th scope="col">#</th><th scope="col">{horizontal}{unitX}</th><th scope="col">{vertical} [{unitY}]</th></tr></thead>
                <tbody>{points.slice(first, stop).map((_, row) => {
                  const i = first + row;
                  const [a, b] = values(i);
                  return <tr key={i} aria-current={i === index ? "true" : undefined}>
                    <th scope="row">{i + 1}</th><td>{number(a)}</td><td>{number(b)}</td>
                  </tr>;
                })}</tbody>
              </table>
            </div>
          </>}
        </details>
      </figcaption>
    </figure>
  );
}
