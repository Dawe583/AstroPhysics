import { useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, TableProperties } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import type { SpecLine } from "@/lib/viz/spectrum";
import { fluxTicks } from "./traceProjection";

type Sample = { x: number; y: number; flagged?: boolean };
type TraceProps = {
  samples: readonly Sample[];
  index: number;
  onSelect: (index: number) => void;
  children?: ReactNode;
} & ({ kind: "flux"; baseline: number } | { kind: "spectrum"; lines: SpecLine[] });

const TIME_TICKS = [0, 50, 100, 150, 200, 250, 299];
const NM_TICKS = [350, 400, 450, 500, 550, 600, 650, 700, 750];
const INTENSITY_TICKS = [0, 0.5, 1, 1.5];

function scale(ticks: number[]) {
  const min = ticks[0];
  const extent = ticks[ticks.length - 1] - min;
  return (value: number) => 100 * (value - min) / extent;
}

/** One source of truth for the line, the reader and all table rows. */
export function TraceReader(props: TraceProps) {
  const { samples, index, onSelect, children } = props;
  const en = useI18n(s => s.language === "en");
  const uid = useId();
  const [expanded, setExpanded] = useState(false);
  const scrollport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = scrollport.current;
    const row = box?.querySelector<HTMLElement>("tr[aria-current]");
    if (!box || !row) return;
    // Follow the cursor inside this locally scrolling table; never jump the page.
    const offset = row.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const header = box.querySelector("thead")?.clientHeight ?? 0;
    if (offset < header || offset + row.clientHeight > box.clientHeight) {
      box.scrollTop += offset - (box.clientHeight - row.clientHeight) / 2;
    }
  }, [expanded, index]);
  const spectrum = props.kind === "spectrum";
  const xTicks = spectrum ? NM_TICKS : TIME_TICKS;
  const { x, y, yTicks, trace } = useMemo(() => {
    const x = scale(xTicks);
    const yTicks = spectrum ? INTENSITY_TICKS : fluxTicks(samples.map(p => p.y));
    const fromBottom = scale(yTicks);
    const y = (value: number) => 100 - fromBottom(value);
    const trace = samples.map(p => x(p.x).toFixed(4) + "," + y(p.y).toFixed(4)).join(" ");
    return { x, y, yTicks, trace };
  }, [samples, spectrum, xTicks]);

  const selected = samples[index];
  const label = spectrum ? (en ? "Synthetic spectrum" : "Syntetické spektrum")
    : (en ? "Synthetic light curve" : "Syntetická světelná křivka");
  const reader = spectrum ? (en ? "Spectrum sample" : "Vzorek spektra")
    : (en ? "Light curve sample" : "Vzorek světelné křivky");
  const abscissa = spectrum ? (en ? "Wavelength" : "Vlnová délka") : (en ? "Time step" : "Časový krok");
  const ordinate = spectrum ? (en ? "Rel. intensity" : "Rel. intenzita") : (en ? "Rel. flux" : "Rel. tok");
  const decimal = (n: number, precision: number) => n.toFixed(precision).replace(".", en ? "." : ",");
  const xValue = (n: number) => spectrum ? decimal(n, 1) + " nm" : String(n);
  const flag = en ? "Dip" : "Pokles";
  const flagText = selected.flagged ? " · " + flag : "";
  const valueLabel = selected.flagged ? (en ? "Flux · dip" : "Tok · pokles") : ordinate;
  const value = abscissa + " " + xValue(selected.x) + ", " + ordinate + " " + decimal(selected.y, 6) + flagText;
  const table = en ? "Sample table" : "Tabulka vzorků";

  return (
    <figure className="trace-reader" data-kind={props.kind} aria-label={reader}>
      <div className="trace-axis-titles" aria-hidden="true">
        <span>{spectrum ? (en ? "Relative intensity" : "Relativní intenzita") : (en ? "Relative flux" : "Relativní tok")}</span><span>{abscissa}{spectrum && " (nm)"}</span>
      </div>
      <div className="trace-frame">
        <div className="trace-art" role="img" aria-label={label} aria-describedby={uid + "-key"}>
          {yTicks.map(t => <span className="trace-row" key={t} style={{ top: y(t) + "%" }}>
            <span>{decimal(t, spectrum ? 1 : 3)}</span>
          </span>)}
          {xTicks.map((t, i) => <span className="trace-column" key={t} data-minor={i % 2 !== 0}
            style={{ left: x(t) + "%" }}><span>{t}</span></span>)}
          {props.kind === "flux" ? (
            <span className="trace-baseline" style={{ top: y(props.baseline) + "%" }} />
          ) : (
            <div className="trace-strip">
              {props.lines.map(line => <span className="trace-guide" key={line.name}
                data-line={line.kind} style={{ left: x(line.nm) + "%" }}><b>{line.name}</b></span>)}
            </div>
          )}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
            {spectrum && <polygon points={"0,100 " + trace + " 100,100"} fill="currentColor" opacity=".072" />}
            <polyline points={trace} vectorEffect="non-scaling-stroke" strokeLinejoin="round"
              strokeWidth={spectrum ? 2.25 : 1.5} fill="none" stroke="currentColor" />
          </svg>
          {samples.map(p => p.flagged && <i key={p.x} className="trace-flag"
            style={{ left: x(p.x) + "%", top: y(p.y) + "%" }} />)}
          <div className="trace-cross" style={{ left: x(selected.x) + "%" }}>
            <i style={{ top: y(selected.y) + "%" }} />
          </div>
        </div>
        <input aria-label={reader} aria-valuetext={value} aria-describedby={uid + "-hint"}
          type="range" min={0} max={samples.length - 1} step={1} value={index}
          onChange={event => onSelect(event.currentTarget.valueAsNumber)}
          onPointerMove={event => {
            if (event.pointerType !== "mouse" || event.buttons || event.currentTarget.matches(":focus-visible")) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const t = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
            onSelect(Math.round(t * (samples.length - 1)));
          }} />
      </div>
      <div className="trace-sample">
        <button type="button" disabled={index === 0} onClick={() => onSelect(index - 1)}
          aria-label={en ? "Previous sample" : "Předchozí vzorek"}><ChevronLeft aria-hidden="true" size={18} /></button>
        <dl>
          <div><dt>{abscissa}</dt><dd>{xValue(selected.x)}</dd></div>
          <div><dt>{valueLabel}</dt><dd data-testid="trace-y">{decimal(selected.y, 6)}</dd></div>
        </dl>
        <button type="button" disabled={index === samples.length - 1} onClick={() => onSelect(index + 1)}
          aria-label={en ? "Next sample" : "Další vzorek"}><ChevronRight aria-hidden="true" size={18} /></button>
      </div>
      <p className="sr-only" id={uid + "-hint"}>
        {en ? "Choose a point on the plot or use the arrow keys. Home and End go to the first and last samples."
          : "Vyber bod v grafu nebo použij šipky. Klávesy Home a End přejdou na první a poslední vzorek."}
      </p>
      <figcaption>
        <div id={uid + "-key"}>{children}</div>
        <details onToggle={event => setExpanded(event.currentTarget.open)}>
          <summary><TableProperties size={16} aria-hidden="true" />{table} · {samples.length}</summary>
          {expanded && <div className="trace-table" ref={scrollport} tabIndex={0} role="region" aria-label={table}>
            <table aria-label={label + " · " + table}>
              <thead><tr>
                <th scope="col">{abscissa}</th><th scope="col">{ordinate}</th>
                {!spectrum && <th scope="col">{en ? "Flag" : "Detekce"}</th>}
              </tr></thead>
              <tbody>{samples.map((p, i) => (
                <tr key={p.x} aria-current={i === index ? "true" : undefined}>
                  <th scope="row">{xValue(p.x)}</th><td>{decimal(p.y, 6)}</td>
                  {!spectrum && <td>{p.flagged ? flag : "–"}</td>}
                </tr>
              ))}</tbody>
            </table>
          </div>}
        </details>
      </figcaption>
    </figure>
  );
}
