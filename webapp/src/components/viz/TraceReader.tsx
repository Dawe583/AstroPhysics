import { useId, useMemo, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import type { SpecLine } from "@/lib/viz/spectrum";
import { fluxTicks } from "./traceProjection";
import { SampleCursor } from "./SampleCursor";
import { SampleLedger } from "./SampleLedger";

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
        <SampleCursor label={reader} valueText={value} index={index} last={samples.length - 1} onSelect={onSelect} />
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
      <figcaption>
        <div id={uid + "-key"}>{children}</div>
        <SampleLedger count={samples.length} index={index} label={label}>
          {() => <>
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
          </>}
        </SampleLedger>
      </figcaption>
    </figure>
  );
}
