import { useMemo, useState } from "react";
import data from "@/data/exo-mass-radius.json";

const planets = (data.planets as unknown as [string, number, number, string][]).map((p) => ({
  name: p[0],
  mass: p[1],
  radius: p[2],
  method: p[3],
}));

const METHOD_TONE: Record<string, string> = {
  Transit: "var(--nm-accent)",
  "Radial Velocity": "var(--nm-green)",
  Microlensing: "var(--nm-orange)",
  Imaging: "var(--nm-violet)",
};

const methodTone = (m: string): string => METHOD_TONE[m] ?? "var(--nm-muted)";

const W = 720;
const H = 360;
const PAD = 48;

const median = (xs: number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length ? s[Math.floor(s.length / 2)] : NaN;
};

const cs = (v: number, d = 2): string =>
  new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: d }).format(v);

export default function MassRadiusPanel() {
  const [showAll, setShowAll] = useState(false);

  const { plotted, counts, xMin, xMax, yMin, yMax } = useMemo(() => {
    const xs = planets.map((p) => p.radius);
    const xMin = Math.log10(0.3);
    const xMax = Math.log10(30);
    const yMin = Math.log10(0.01);
    const yMax = Math.log10(10000);
    const px = (r: number) => PAD + ((Math.log10(r) - xMin) / (xMax - xMin)) * (W - 2 * PAD);
    const py = (m: number) => H - PAD - ((Math.log10(m) - yMin) / (yMax - yMin)) * (H - 2 * PAD);
    const step = Math.max(1, Math.ceil(xs.length / 1200));
    const plot = planets
      .filter((p) => p.radius >= 0.3 && p.radius <= 30 && p.mass >= 0.01 && p.mass <= 10000)
      .filter((_, i) => i % step === 0)
      .map((p) => ({ ...p, x: px(p.radius), y: py(p.mass) }));
    const counts: Record<string, number> = {};
    for (const p of planets) counts[p.method] = (counts[p.method] ?? 0) + 1;
    return { plotted: plot, counts, xMin, xMax, yMin, yMax };
  }, []);

  const px = (r: number) => PAD + ((Math.log10(r) - xMin) / (xMax - xMin)) * (W - 2 * PAD);
  const py = (m: number) => H - PAD - ((Math.log10(m) - yMin) / (yMax - yMin)) * (H - 2 * PAD);
  const decadeTicks = (lo: number, hi: number) => {
    const out: number[] = [];
    for (let e = Math.ceil(lo); e <= Math.floor(hi); e += 1) out.push(Math.pow(10, e));
    return out;
  };

  const [rX, rY] = [decadeTicks(xMin, xMax), decadeTicks(yMin, yMax)];
  const medR = median(planets.map((p) => p.radius));
  const medM = median(planets.map((p) => p.mass));

  return (
    <div className="ap-table-scroll" style={{ padding: 16 }}>
      <h2 className="obs-h2">Mass–radius diagram</h2>
      <p className="obs-caption" style={{ marginTop: 0 }}>
        {data.n_plotted} planet s měřenou hmotností i poloměrem ze snapshotu PSCompPars ({data.n_total} celkem).
        Medián R = {cs(medR)} R⊕, medián M = {cs(medM)} M⊕.
      </p>
      <figure className="m-0">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label="Mass–radius diagram: hmotnost v jednotkách Země proti poloměru v jednotkách Země v logaritmickém měřítku, obarveno podle metody objevu"
          className="obs-chart-svg"
        >
          {rX.map((t) => (
            <g key={`x${t}`}>
              <line x1={px(t)} y1={PAD} x2={px(t)} y2={H - PAD} stroke="var(--nm-glass-border)" strokeDasharray="2 4" />
              <text x={px(t)} y={H - PAD + 16} textAnchor="middle" fontSize={10} fill="var(--nm-muted)">{t}</text>
            </g>
          ))}
          {rY.map((t) => (
            <g key={`y${t}`}>
              <line x1={PAD} y1={py(t)} x2={W - PAD} y2={py(t)} stroke="var(--nm-glass-border)" strokeDasharray="2 4" />
              <text x={PAD - 6} y={py(t) + 3} textAnchor="end" fontSize={10} fill="var(--nm-muted)">{t}</text>
            </g>
          ))}
          {plotted.map((p) => (
            <circle key={`${p.name}-${p.radius}-${p.mass}`} cx={p.x} cy={p.y} r={1.6} fill={methodTone(p.method)} opacity={0.55} />
          ))}
          <text x={W / 2} y={H - 8} textAnchor="middle" fontSize={11} fill="var(--nm-muted)">poloměr R [R⊕] (log)</text>
          <text x={14} y={H / 2} textAnchor="middle" fontSize={11} fill="var(--nm-muted)" transform={`rotate(-90 14 ${H / 2})`}>hmotnost M [M⊕] (log)</text>
        </svg>
      </figure>
      <div className="flex flex-wrap gap-3" style={{ marginTop: 8 }}>
        {Object.entries(counts)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([m, n]) => (
            <span key={m} className="flex items-center gap-1.5 text-xs text-[var(--nm-muted)]">
              <span aria-hidden="true" style={{ width: 8, height: 8, borderRadius: 999, background: methodTone(m), display: "inline-block" }} />
              {m}: {n}
            </span>
          ))}
      </div>
      <details className="obs-details" open={showAll} onToggle={(e) => setShowAll((e.target as HTMLDetailsElement).open)}>
        <summary>Vybrané řádky (textová alternativa)</summary>
        <div className="ap-table-scroll">
          <table className="obs-table">
            <caption>Každý 500. záznam seřazený podle hmotnosti; plná data v aplikaci</caption>
            <thead>
              <tr><th scope="col">Planeta</th><th scope="col">M [M⊕]</th><th scope="col">R [R⊕]</th><th scope="col">Metoda</th></tr>
            </thead>
            <tbody>
              {planets.filter((_, i) => i % 500 === 0).map((p) => (
                <tr key={p.name}>
                  <th scope="row">{p.name}</th>
                  <td>{cs(p.mass, 3)}</td>
                  <td>{cs(p.radius, 3)}</td>
                  <td>{p.method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <p className="obs-source">SHA-256 zdroje: {data.sha256}</p>
    </div>
  );
}
