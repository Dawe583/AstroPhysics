import { memo, useMemo } from "react";
import { MathFormula } from "@/components/ui/MathFormula";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ReferenceLine } from "recharts";
import {
  hawkingTemperature, MSUN, bptEfficiency, schwarzschildRadius, transitDepthPpm,
  geometricTransitProbability, hohmannDeltaV, MU_EARTH, timeDilationFactor, twinParadox,
  warpEnergyExact, C, YR, RSUN, AU, type ParamMap,
} from "@/lib/studio/presets";

const TABLE_MAX = 60;

function formatCell(v: number | undefined): string {
  if (v === undefined || !Number.isFinite(v)) return "—";
  return Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-2 && v !== 0) ? v.toExponential(2) : String(Number(v.toPrecision(4)));
}

function Card({ title, mathLabel, tex, sub, rows, lines, children }: { title: string; mathLabel?: string; tex?: string; sub: string; rows: Record<string, number>[]; lines: { key: string; name: string }[]; children: React.ReactNode }) {
  const tableStep = Math.max(1, Math.ceil(rows.length / TABLE_MAX));
  const tableRows = rows.filter((_, i) => i % tableStep === 0);
  return (
    <div className="nm-card p-5">
      <h4 className="font-bold mb-1">{mathLabel ?? title}</h4>
      {tex && <div className="text-sm mb-1"><MathFormula tex={tex} /></div>}
      <p className="text-xs text-[var(--nm-muted)] mb-3">{sub}</p>
      <div style={{ height: 240 }} role="img" aria-label={`${mathLabel ?? title}. ${sub}`}>
        <ResponsiveContainer>
          {children as React.ReactElement}
        </ResponsiveContainer>
      </div>
      <details className="obs-details">
        <summary>Tabulka hodnot (textová alternativa)</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={`Tabulka hodnot: ${mathLabel ?? title}`}>
          <table className="obs-table">
            <caption>
              {mathLabel ?? title}. {sub}{" "}
              {tableStep > 1
                ? `Vzorkováno: každý ${tableStep}. bod, ${tableRows.length} z ${rows.length} bodů; tabulka omezena na ${TABLE_MAX} řádků.`
                : `Všech ${rows.length} bodů.`}{" "}
              Vzorkování se týká jen tabulky.
            </caption>
            <thead>
              <tr>
                <th scope="col">x</th>
                {lines.map((l) => <th key={l.key} scope="col">{l.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {tableRows.map((row, i) => (
                <tr key={i}>
                  <td className="mono">{formatCell(row.x)}</td>
                  {lines.map((l) => <td key={l.key} className="mono">{formatCell(row[l.key])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
const logTicks = [1e-3, 1e-2, 1e-1, 1, 10, 100, 1000];

const MAX_POINTS = 300;

/** Prevzorkuj rady na max 300 bodu (recharts vykon). */
function capRows<T extends Record<string, number>>(rows: T[]): T[] {
  if (rows.length <= MAX_POINTS) return rows;
  const step = Math.ceil(rows.length / MAX_POINTS);
  return rows.filter((_, i) => i % step === 0).slice(0, MAX_POINTS);
}

function StudioChartsInner({ id, mapped }: { id: string; mapped: ParamMap }) {
  const d = useMemo(() => build(id, mapped).map((s) => ({ ...s, rows: capRows(s.rows) })), [id, mapped]);
  return (
    <div className="ap-charts grid gap-4 md:grid-cols-2">
      {d.map((s) => (
        <Card key={s.title} title={s.title} mathLabel={s.mathLabel} tex={s.tex} sub={s.sub} rows={s.rows} lines={s.lines}>
          <LineChart data={s.rows} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--nm-glass-border)" strokeDasharray="3 3" opacity={0.3} />
            <XAxis dataKey="x" tick={{ fontSize: 10 }} type="number" domain={["auto", "auto"]} scale={s.logX ? "log" : "auto"} ticks={s.logX ? logTicks : undefined} />
            <YAxis tick={{ fontSize: 10 }} scale={s.logY ? "log" : "auto"} domain={["auto", "auto"]} width={64} tickFormatter={(v: number) => (s.logY ? Number(v).toExponential(0) : String(v))} />
            <Tooltip contentStyle={{ background: "var(--nm-surface)", border: "1px solid var(--nm-glass-border)", color: "var(--nm-text)" }} formatter={(v) => (typeof v === "number" ? (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-2 && v !== 0) ? v.toExponential(2) : Number(v.toPrecision(4))) : v)} labelFormatter={(x) => `x = ${x}`} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {s.refY !== undefined && <ReferenceLine y={s.refY} stroke="var(--nm-muted)" strokeDasharray="4 4" />}
            {s.lines.map((l) => (
              <Line key={l.key} type="monotone" dataKey={l.key} name={l.name} stroke={l.color} dot={false} strokeWidth={2} isAnimationActive={false} />
            ))}
          </LineChart>
        </Card>
      ))}
    </div>
  );
}

interface Built { title: string; mathLabel?: string; tex?: string; sub: string; rows: Record<string, number>[]; lines: { key: string; name: string; color: string }[]; logX?: boolean; logY?: boolean; refY?: number }

function build(id: string, m: ParamMap): Built[] {
  const N = 60;
  const lin = (a: number, b: number, n = N) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
  const log = (a: number, b: number, n = N) => Array.from({ length: n }, (_, i) => a * Math.pow(b / a, i / (n - 1)));
  switch (id) {
    case "black-hole": {
      const ms = log(0.1, 100);
      const rows = ms.map((k) => ({ x: k, T: hawkingTemperature(k * MSUN), CMB: 2.725 }));
      return [{ title: "T_H(M) log-log + CMB", mathLabel: "Hawkingova teplota a CMB", tex: String.raw`T_H(M)`, sub: "Hawkingova teplota vs hmotnost [M☉]; čára CMB 2,725 K.", rows, lines: [{ key: "T", name: "T_H [K]", color: "var(--nm-orange)" }, { key: "CMB", name: "CMB", color: "var(--nm-accent)" }], logX: true, logY: true }];
    }
    case "quasar": {
      const rows = lin(-1, 1).map((a) => ({ x: Number(a.toFixed(3)), eta: bptEfficiency(a) }));
      return [{ title: "η(a*) — účinnost akrece", mathLabel: "Účinnost akrece", tex: String.raw`\eta(a_*)`, sub: "BPT účinnost η(a*), a* ∈ [−1, 1]: 0,0377 (a* = −1) → 0,372 (a* = 1, clamp); Thorne 0,321 při 0,998.", rows, lines: [{ key: "eta", name: "η", color: "var(--nm-orange)" }], refY: 0.321 }];
    }
    case "galaxy": {
      const rs = lin(1, 24);
      const v0 = 220;
      const rows = rs.map((r) => ({ x: Number(r.toFixed(2)), flat: v0, kepler: v0 * Math.sqrt(8 / r) }));
      return [{ title: "v(r) — plochá vs keplerovská", mathLabel: "Rotační rychlost: plochá a keplerovská křivka", tex: String.raw`v(r)`, sub: "MW kalibrace 220 km/s v 8 kpc; galaxie drží plochou.", rows, lines: [{ key: "flat", name: "plochá (halo)", color: "var(--nm-accent)" }, { key: "kepler", name: "keplerovská", color: "var(--nm-orange)" }] }];
    }
    case "grav-waves": {
      const Ds = log(40, 4000, 40);
      const mc = 28.09 * MSUN;
      const rows = Ds.map((D) => ({ x: Number((D).toFixed(1)), h: (4 * Math.pow(6.6743e-11 * mc, 5 / 3) * Math.pow(Math.PI * 150, 2 / 3)) / (Math.pow(C, 4) * D * 1e6 * 3.0856775814913673e16) }));
      return [{ title: "h(D) — strain vs vzdálenost", mathLabel: "Amplituda gravitační vlny podle vzdálenosti", tex: String.raw`h(D)`, sub: "GW150914-like, f = 150 Hz; pásmo LIGO 1e-22–1e-20.", rows, lines: [{ key: "h", name: "h", color: "var(--nm-violet)" }], logX: true, logY: true }];
    }
    case "starship": {
      const acc = (m["accelG"] ?? 1) * 9.80665;
      const dists = lin(1, 50);
      const rows = dists.map((ly) => {
        const dist = ly * C * YR;
        const X = (acc * dist) / (2 * C * C);
        return { x: Number(ly.toFixed(2)), ship: (((2 * C) / acc) * Math.acosh(X + 1)) / YR, earth: (((2 * C) / acc) * Math.sqrt((X + 1) * (X + 1) - 1)) / YR };
      });
      const betas = lin(0.05, 0.99, 40);
      const rows2 = betas.map((b) => ({ x: Number(b.toFixed(3)), rel: Math.exp(Math.atanh(b) ), newt: Math.exp(b) }));
      return [
        { title: "TOF — loď vs Země (roky)", sub: `a = ${m["accelG"] ?? 1} g, profil brzdi uprostřed.`, rows, lines: [{ key: "ship", name: "t_ship", color: "var(--nm-accent)" }, { key: "earth", name: "t_earth", color: "var(--nm-orange)" }] },
        { title: "R(β) — rel vs newtonská raketa", mathLabel: "Hmotnostní poměr: relativistická a newtonská raketa", tex: String.raw`R(\beta)`, sub: "Hmotnostní poměr pro v_e = c (fotonová). R = √3 při β = 0,5.", rows: rows2, lines: [{ key: "rel", name: "relativistická", color: "var(--nm-accent)" }, { key: "newt", name: "newtonská", color: "var(--nm-muted)" }], logY: true },
      ];
    }
    case "transit": {
      const ks = log(0.003, 0.15);
      const rows = ks.map((k) => ({ x: Number(k.toPrecision(3)), d: transitDepthPpm(k) }));
      const aas = log(0.05, 2, 40);
      const rows2 = aas.map((a) => ({ x: Number(a.toPrecision(3)), p: geometricTransitProbability(1, a) * 100 }));
      return [
        { title: "δ(Rp/R*) — hloubka tranzitu", mathLabel: "Hloubka tranzitu", tex: String.raw`\delta=(R_p/R_*)^2`, sub: "δ = (Rp/R*)²; Země 83,86 ppm. Log-log.", rows, lines: [{ key: "d", name: "δ [ppm]", color: "var(--nm-accent)" }], logX: true, logY: true },
        { title: "p(a) — pravděpodobnost tranzitu", mathLabel: "Pravděpodobnost tranzitu", tex: String.raw`p=R_*/a`, sub: "p = R*/a [%]; 0,465 % při 1 AU.", rows: rows2, lines: [{ key: "p", name: "p [%]", color: "var(--nm-orange)" }], logX: true, logY: true },
      ];
    }
    case "orbital": {
      const r2s = log(7000e3, 450000e3, 50);
      const rows = r2s.map((r2) => { const h = hohmannDeltaV(MU_EARTH, 6678e3, r2); return { x: Number((r2 / 1000).toFixed(0)), dv: h.total / 1000, tof: h.transferTimeS / 3600 }; });
      return [{ title: "Δv / TOF(r₂) z LEO", mathLabel: "Hohmannův přelet z LEO: změna rychlosti a doba přeletu", tex: String.raw`\Delta v,\;t_{\mathrm{transfer}}(r_2)`, sub: "Hohmann z 6678 km; GEO 3,89 km/s, TOF 5,275 h.", rows, lines: [{ key: "dv", name: "Δv [km/s]", color: "var(--nm-accent)" }, { key: "tof", name: "TOF [h]", color: "var(--nm-orange)" }], logX: true }];
    }
    case "warp-bubble": {
      const ds = log(1e-6, 3, 40);
      const R = m["R"] ?? 100, v = m["v"] ?? 1;
      const rows = ds.map((dd) => ({ x: dd, E: Math.abs(-((v * v * R * R) / (36 * dd))) }));
      return [{ title: "|E_asym|(Δ) — asymptota ∝ 1/Δ", mathLabel: "Absolutní hodnota asymptotické energie", tex: String.raw`|E_{\mathrm{asym}}|\propto1/\Delta`, sub: `R = ${R.toPrecision(3)} m, v = ${v.toPrecision(3)} c. Křivka je asymptota −v²R²/(36Δ); exaktní kvadratura je jen v ověření warp presetu.` , rows, lines: [{ key: "E", name: "|E_asym| [m]", color: "var(--nm-violet)" }], logX: true, logY: true }];
    }
    case "wormhole": {
      const ps = lin(0.25, 4);
      const r0 = m["throatR"] ?? 100;
      const rows = ps.map((p) => ({ x: Number(p.toFixed(2)), bp: -p, nec: (-p - 1) / (8 * Math.PI * r0 * r0) }));
      return [{ title: "b′(p), NEC(p) v hrdle", mathLabel: "Derivace tvarové funkce a energetická podmínka v hrdle", tex: String.raw`b'(r_0)=-p,\quad \rho+p_r=\frac{-p-1}{8\pi r_0^2}`, sub: `r₀ = ${Number(r0).toPrecision(3)} m; flare-out ∀p, NEC vždy < 0.`, rows, lines: [{ key: "bp", name: "b′", color: "var(--nm-accent)" }, { key: "nec", name: "ρ+p_r (škál.)", color: "var(--nm-orange)" }] }];
    }
    case "pulsar": {
      const Ps = log(0.05, 2, 50);
      const rows = Ps.map((P) => ({ x: Number(P.toPrecision(3)), edot: (4 * Math.PI * Math.PI * 1e38 * 4.21e-13 * (0.0335 / P)) / Math.pow(P, 3) }));
      return [{ title: "Ė(P) ∝ P⁻⁴", mathLabel: "Ztráta rotační energie pulsaru", tex: String.raw`\dot E(P)\propto P^{-4}`, sub: "Spin-down zářivost; kotva Krab 33,5 ms.", rows, lines: [{ key: "edot", name: "Ė [W]", color: "var(--nm-accent)" }], logX: true, logY: true }];
    }
    case "timemachine": {
      const bs = lin(0.05, 0.99, 50);
      const rows = bs.map((b) => { const t = twinParadox(b, 1); return { x: Number(b.toFixed(3)), home: t.earthYears, ship: t.shipProperYears, gamma: timeDilationFactor(b) }; });
      return [{ title: "Dvojčata: doma / loď (β)", mathLabel: "Dvojčata: čas doma a na lodi", tex: String.raw`\beta`, sub: "Graf pro vlastní čas lodi 1 yr: při β = 0,6 doma 1,25 yr (γ = 1,25). Kotva x = 4 ly (13,33 / 10,67 yr) je v ověření presetu.", rows, lines: [{ key: "home", name: "doma", color: "var(--nm-orange)" }, { key: "ship", name: "loď", color: "var(--nm-accent)" }, { key: "gamma", name: "γ", color: "var(--nm-violet)" }] }];
    }
    case "curvature": {
      const bs = lin(1.5, 8, 50);
      const M = (m["mass"] ?? 1.2) * 1.98847e30;
      const rows = bs.map((k) => { const b = k * RSUN; const a = ((4 * 6.6743e-11 * M) / (C * C * b)) / 4.84813681109536e-6; return { x: Number(k.toFixed(2)), gr: a, newt: a / 2 }; });
      return [{ title: "α(b) — OTR vs Newton", mathLabel: "Úhel ohybu: OTR a Newton", tex: String.raw`\alpha(b)`, sub: "Úhel ohybu [″]; OTR přesně 2×; kalibrace 1,7512″ na limbu.", rows, lines: [{ key: "gr", name: "OTR", color: "var(--nm-accent)" }, { key: "newt", name: "Newton", color: "var(--nm-muted)" }] }];
    }
    default: {
      // quasar fallback shares eta chart already; drake-like N(L) not a preset — show eta
      const rows = lin(-1, 1).map((a) => ({ x: Number(a.toFixed(3)), eta: bptEfficiency(a) }));
      return [{ title: "η(a*)", mathLabel: "Účinnost akrece", tex: String.raw`\eta(a_*)`, sub: "Účinnost akrece η(a*), a* ∈ [−1, 1]: 0,0377 (a* = −1) → 0,372 (a* = 1, clamp).", rows, lines: [{ key: "eta", name: "η", color: "var(--nm-orange)" }] }];
    }
  }
}

// re-export to keep warp memoization referenced (avoids dead-code elimination confusion)
export { warpEnergyExact };
void AU;
void schwarzschildRadius;

const StudioCharts = memo(StudioChartsInner);
export default StudioCharts;
