import { memo, useCallback, useMemo, useState } from "react";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend, ReferenceLine, useChartWidth, usePlotArea } from "recharts";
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
  const { t } = useI18n();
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
        <summary>{t("Tabulka hodnot (textová alternativa)")}</summary>
        <div className="ap-table-scroll" tabIndex={0} role="region" aria-label={t("Tabulka hodnot: {title}", { title: mathLabel ?? title })}>
          <table className="obs-table">
            <caption>
              {mathLabel ?? title}. {sub}{" "}
              {tableStep > 1
                ? t("Vzorkováno: každý {step}. bod, {shown} z {total} bodů; tabulka omezena na {max} řádků.", { step: String(tableStep), shown: String(tableRows.length), total: String(rows.length), max: String(TABLE_MAX) })
                : t("Všech {total} bodů.", { total: String(rows.length) })}{" "}
              {t("Vzorkování se týká jen tabulky.")}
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

const logLabel = (x: number) => x < 0.001 ? x.toExponential() : String(x);

function LogXAxis({ rows }: { rows: Record<string, number>[] }) {
  const width = usePlotArea()?.width ?? 0;
  // Measure the first visible monospaced label, not Recharts' shared span:
  // high contrast + reduced motion can cache its previous font size.
  const [ch, setCh] = useState(0);
  const measure = useCallback((label: SVGTextElement | null) => {
    if (!label) return;
    const read = () => {
      const count = label.getNumberOfChars();
      if (count) setCh(label.getComputedTextLength() / count);
    };
    const observer = new ResizeObserver(read);
    observer.observe(label);
    read();
    return () => observer.disconnect();
  }, []);

  const xs = rows.map(row => row.x);
  const lo = Math.min(...xs);
  const hi = Math.max(...xs);
  if (!(lo > 0 && hi > lo && Number.isFinite(hi))) return null;

  // Reserve both endpoints before trying interior decades. The last label
  // can extend into the 16px chart margin; the tick stays on the data.
  const gap = 5;
  const lastWidth = logLabel(hi).length * ch;
  const lastDx = Math.min(lastWidth / 2, 14);
  const end = width + lastDx - lastWidth;
  const firstDx = Math.min(logLabel(lo).length * ch / 2, Math.max(ch, end - gap));
  const ticks = [lo];
  let edge = firstDx;
  for (let power = Math.floor(Math.log10(lo)) + 1; ch > 0 && power < Math.log10(hi); power++) {
    const value = Number(`1e${power}`);
    const center = width * Math.log(value / lo) / Math.log(hi / lo);
    const half = logLabel(value).length * ch / 2;
    if (center - half < edge + gap || center + half > end - gap) continue;
    ticks.push(value);
    edge = center + half;
  }
  ticks.push(hi);

  return (
    <XAxis dataKey="x" type="number" domain={["auto", "auto"]} scale="log"
      ticks={ticks} interval={0} tickSize={3}
      tick={({ x, y, payload }) => {
        const first = payload.value === lo;
        const last = payload.value === hi;
        return (
          <text ref={first ? measure : undefined} x={x} y={y} dy=".7em"
            textAnchor={first || last ? "end" : "middle"} dx={first ? firstDx : last ? lastDx : 0}
            fontFamily="var(--font-mono)" fontSize=".75rem" fill="var(--nm-muted)">
            {logLabel(payload.value)}
          </text>
        );
      }} />
  );
}

function StudioTooltip() {
  const width = useChartWidth();
  const plot = usePlotArea();
  // Recharts clamps to the plot's left edge, not the card's. Give long
  // readings the full chart width on narrow cards instead of clipping.
  const inset = 4;
  const compact = width !== undefined && width < 320;
  const maxWidth = compact ? Math.max(0, width - 2 * inset) : plot?.width || undefined;
  return (
    <Tooltip
      position={compact ? { x: inset, y: inset } : undefined}
      contentStyle={{
        background: "var(--nm-surface)", border: "1px solid var(--nm-glass-border)", color: "var(--nm-text)",
        whiteSpace: "normal", overflowWrap: "anywhere", maxWidth,
        // Keep the default leading at 100%; avoid consuming the legend at large text.
        lineHeight: "min(1.5em, calc(1em + 8px))",
        ...(compact && { fontSize: ".875rem", lineHeight: 1.1, padding: ".25em .375em" }),
      }}
      labelStyle={compact ? { wordBreak: "break-all" } : undefined}
      itemStyle={compact ? { paddingTop: 1, paddingBottom: 1 } : undefined}
      formatter={(v) => (typeof v === "number" ? (Math.abs(v) >= 1e4 || (Math.abs(v) < 1e-2 && v !== 0) ? v.toExponential(2) : Number(v.toPrecision(4))) : v)}
      labelFormatter={(x) => `x = ${x}`} />
  );
}

const MAX_POINTS = 300;

/** Prevzorkuj rady na max 300 bodu (recharts vykon). */
function capRows<T extends Record<string, number>>(rows: T[]): T[] {
  if (rows.length <= MAX_POINTS) return rows;
  const step = Math.ceil(rows.length / MAX_POINTS);
  return rows.filter((_, i) => i % step === 0).slice(0, MAX_POINTS);
}

function StudioChartsInner({ id, mapped }: { id: string; mapped: ParamMap }) {
  const { t } = useI18n();
  const language = useI18n((s) => s.language);
  const d = useMemo(() => build(id, mapped, t).map((s) => ({ ...s, rows: capRows(s.rows) })), [id, mapped, language]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="ap-charts grid gap-4 md:grid-cols-2">
      {d.map((s) => (
        <Card key={s.title} title={s.title} mathLabel={s.mathLabel} tex={s.tex} sub={s.sub} rows={s.rows} lines={s.lines}>
          <LineChart data={s.rows} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}>
            <CartesianGrid stroke="var(--nm-glass-border)" strokeDasharray="3 3" opacity={0.3} />
            {s.logX ? <LogXAxis rows={s.rows} /> :
              <XAxis dataKey="x" tick={{ fontSize: 10 }} type="number" domain={["auto", "auto"]} />}
            <YAxis tick={{ fontSize: 10 }} scale={s.logY ? "log" : "auto"} domain={["auto", "auto"]} width={64} tickFormatter={(v: number) => (s.logY ? Number(v).toExponential(0) : String(v))} />
            <StudioTooltip />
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

function build(id: string, m: ParamMap, t: (key: string, params?: Record<string, string>) => string): Built[] {
  const N = 60;
  const lin = (a: number, b: number, n = N) => Array.from({ length: n }, (_, i) => a + ((b - a) * i) / (n - 1));
  const log = (a: number, b: number, n = N) => Array.from({ length: n }, (_, i) => a * Math.pow(b / a, i / (n - 1)));
  switch (id) {
    case "black-hole": {
      const ms = log(0.1, 100);
      const rows = ms.map((k) => ({ x: k, T: hawkingTemperature(k * MSUN), CMB: 2.725 }));
      return [{ title: t("T_H(M) log-log + CMB"), mathLabel: t("Hawkingova teplota a CMB"), tex: String.raw`T_H(M)`, sub: t("Hawkingova teplota vs hmotnost [M☉]; čára CMB 2,725\u00A0K."), rows, lines: [{ key: "T", name: t("T_H [K]"), color: "var(--nm-orange)" }, { key: "CMB", name: "CMB", color: "var(--nm-accent)" }], logX: true, logY: true }];
    }
    case "quasar": {
      const rows = lin(0, 1).map((a) => ({ x: Number(a.toFixed(3)), eta: bptEfficiency(a) }));
      return [{ title: t("η(a*) — účinnost akrece"), mathLabel: t("Účinnost akrece"), tex: String.raw`\eta(a_*)`, sub: t("BPT účinnost η(a*), a* ∈ [−1, 1]: 0,0377 (a* = −1) → 0,372 (a* = 1, clamp); Thorne 0,321 při 0,998."), rows, lines: [{ key: "eta", name: "η", color: "var(--nm-orange)" }], refY: 0.321 }];
    }
    case "galaxy": {
      const rs = lin(1, 24);
      const v0 = 220;
      const rows = rs.map((r) => ({ x: Number(r.toFixed(2)), flat: v0, kepler: v0 * Math.sqrt(8 / r) }));
      return [{ title: t("v(r) — plochá vs keplerovská"), mathLabel: t("Rotační rychlost: plochá a keplerovská křivka"), tex: String.raw`v(r)`, sub: t("MW kalibrace 220\u00A0km/s v 8\u00A0kpc; galaxie drží plochou."), rows, lines: [{ key: "flat", name: t("plochá (halo)"), color: "var(--nm-accent)" }, { key: "kepler", name: t("keplerovská"), color: "var(--nm-orange)" }] }];
    }
    case "grav-waves": {
      const Ds = log(40, 4000, 40);
      const mc = 28.09 * MSUN;
      const rows = Ds.map((D) => ({ x: Number((D).toFixed(1)), h: (4 * Math.pow(6.6743e-11 * mc, 5 / 3) * Math.pow(Math.PI * 150, 2 / 3)) / (Math.pow(C, 4) * D * 1e6 * 3.0856775814913673e16) }));
      return [{ title: t("h(D) — strain vs vzdálenost"), mathLabel: t("Amplituda gravitační vlny podle vzdálenosti"), tex: String.raw`h(D)`, sub: t("GW150914-like, f = 150\u00A0Hz; pásmo LIGO 1e-22–1e-20."), rows, lines: [{ key: "h", name: "h", color: "var(--nm-violet)" }], logX: true, logY: true }];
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
        { title: t("TOF — loď vs Země (roky)"), sub: t("a = {accel} g, profil brzdi uprostřed.", { accel: String(m["accelG"] ?? 1) }), rows, lines: [{ key: "ship", name: "t_ship", color: "var(--nm-accent)" }, { key: "earth", name: "t_earth", color: "var(--nm-orange)" }] },
        { title: t("R(β) — rel vs newtonská raketa"), mathLabel: t("Hmotnostní poměr: relativistická a newtonská raketa"), tex: String.raw`R(\beta)`, sub: t("Hmotnostní poměr pro v_e = c (fotonová). R = √3 při β = 0,5."), rows: rows2, lines: [{ key: "rel", name: t("relativistická"), color: "var(--nm-accent)" }, { key: "newt", name: t("newtonská"), color: "var(--nm-muted)" }], logY: true },
      ];
    }
    case "transit": {
      const ks = log(0.003, 0.15);
      const rows = ks.map((k) => ({ x: Number(k.toPrecision(3)), d: transitDepthPpm(k) }));
      const aas = log(0.05, 2, 40);
      const rows2 = aas.map((a) => ({ x: Number(a.toPrecision(3)), p: geometricTransitProbability(1, a) * 100 }));
      return [
        { title: t("δ(Rp/R*) — hloubka tranzitu"), mathLabel: t("Hloubka tranzitu"), tex: String.raw`\delta=(R_p/R_*)^2`, sub: t("δ = (Rp/R*)²; Země 83,86\u00A0ppm. Log-log."), rows, lines: [{ key: "d", name: t("δ [ppm]"), color: "var(--nm-accent)" }], logX: true, logY: true },
        { title: t("p(a) — pravděpodobnost tranzitu"), mathLabel: t("Pravděpodobnost tranzitu"), tex: String.raw`p=R_*/a`, sub: t("p = R*/a [%]; 0,465\u00A0% při 1\u00A0AU."), rows: rows2, lines: [{ key: "p", name: t("p [%]"), color: "var(--nm-orange)" }], logX: true, logY: true },
      ];
    }
    case "orbital": {
      const r2s = log(7000e3, 450000e3, 50);
      const rows = r2s.map((r2) => { const h = hohmannDeltaV(MU_EARTH, 6678e3, r2); return { x: Number((r2 / 1000).toFixed(0)), dv: h.total / 1000, tof: h.transferTimeS / 3600 }; });
      return [{ title: t("Δv / TOF(r₂) z LEO"), mathLabel: t("Hohmannův přelet z LEO: změna rychlosti a doba přeletu"), tex: String.raw`\Delta v,\;t_{\mathrm{transfer}}(r_2)`, sub: t("Hohmann z 6678\u00A0km; GEO 3,89\u00A0km/s, TOF 5,275\u00A0h."), rows, lines: [{ key: "dv", name: t("Δv [km/s]"), color: "var(--nm-accent)" }, { key: "tof", name: t("TOF [h]"), color: "var(--nm-orange)" }], logX: true }];
    }
    case "warp-bubble": {
      const ds = log(1e-6, 3, 40);
      const R = m["R"] ?? 100, v = m["v"] ?? 1;
      const rows = ds.map((dd) => ({ x: dd, E: Math.abs(-((v * v * R * R) / (36 * dd))) }));
      return [{ title: t("|E_asym|(Δ) — asymptota ∝ 1/Δ"), mathLabel: t("Absolutní hodnota asymptotické energie"), tex: String.raw`|E_{\mathrm{asym}}|\propto1/\Delta`, sub: t("R = {R}\u00A0m, v = {v} c. Křivka je asymptota −v²R²/(36Δ); exaktní kvadratura je jen v ověření warp presetu.", { R: R.toPrecision(3), v: v.toPrecision(3) }) , rows, lines: [{ key: "E", name: t("|E_asym| [m]"), color: "var(--nm-violet)" }], logX: true, logY: true }];
    }
    case "wormhole": {
      const ps = lin(0.25, 4);
      const r0 = m["throatR"] ?? 100;
      const rows = ps.map((p) => ({ x: Number(p.toFixed(2)), bp: -p, nec: (-p - 1) / (8 * Math.PI * r0 * r0) }));
      return [{ title: t("b′(p), NEC(p) v hrdle"), mathLabel: t("Derivace tvarové funkce a energetická podmínka v hrdle"), tex: String.raw`b'(r_0)=-p,\quad \rho+p_r=\frac{-p-1}{8\pi r_0^2}`, sub: t("r₀ = {r0}\u00A0m; flare-out ∀p, NEC vždy < 0.", { r0: Number(r0).toPrecision(3) }), rows, lines: [{ key: "bp", name: t("b′"), color: "var(--nm-accent)" }, { key: "nec", name: t("ρ+p_r (škál.)"), color: "var(--nm-orange)" }] }];
    }
    case "pulsar": {
      const Ps = log(0.05, 2, 50);
      const rows = Ps.map((P) => ({ x: Number(P.toPrecision(3)), edot: (4 * Math.PI * Math.PI * 1e38 * 4.21e-13 * (0.0335 / P)) / Math.pow(P, 3) }));
      return [{ title: t("Ė(P) ∝ P⁻⁴"), mathLabel: t("Ztráta rotační energie pulsaru"), tex: String.raw`\dot E(P)\propto P^{-4}`, sub: t("Spin-down zářivost; kotva Krab 33,5 ms."), rows, lines: [{ key: "edot", name: t("Ė [W]"), color: "var(--nm-accent)" }], logX: true, logY: true }];
    }
    case "timemachine": {
      const bs = lin(0.05, 0.99, 50);
      const rows = bs.map((b) => { const t = twinParadox(b, 1); return { x: Number(b.toFixed(3)), home: t.earthYears, ship: t.shipProperYears, gamma: timeDilationFactor(b) }; });
      return [{ title: t("Dvojčata: doma / loď (β)"), mathLabel: t("Dvojčata: čas doma a na lodi"), tex: String.raw`\beta`, sub: t("Graf pro vlastní čas lodi 1\u00A0yr: při β = 0,6 doma 1,25\u00A0yr (γ = 1,25). Kotva x = 4\u00A0ly (13,33 / 10,67\u00A0yr) je v ověření presetu."), rows, lines: [{ key: "home", name: t("doma"), color: "var(--nm-orange)" }, { key: "ship", name: t("loď"), color: "var(--nm-accent)" }, { key: "gamma", name: t("γ"), color: "var(--nm-violet)" }] }];
    }
    case "curvature": {
      const bs = lin(1.5, 8, 50);
      const M = (m["mass"] ?? 1.2) * 1.98847e30;
      const rows = bs.map((k) => { const b = k * RSUN; const a = ((4 * 6.6743e-11 * M) / (C * C * b)) / 4.84813681109536e-6; return { x: Number(k.toFixed(2)), gr: a, newt: a / 2 }; });
      return [{ title: t("α(b) — OTR vs Newton"), mathLabel: t("Úhel ohybu: OTR a Newton"), tex: String.raw`\alpha(b)`, sub: t("Úhel ohybu [″]; OTR přesně 2×; kalibrace 1,7512″ na limbu."), rows, lines: [{ key: "gr", name: "OTR", color: "var(--nm-accent)" }, { key: "newt", name: t("Newton"), color: "var(--nm-muted)" }] }];
    }
    default: {
      // quasar fallback shares eta chart already; drake-like N(L) not a preset — show eta
      const rows = lin(0, 1).map((a) => ({ x: Number(a.toFixed(3)), eta: bptEfficiency(a) }));
      return [{ title: t("η(a*)"), mathLabel: t("Účinnost akrece"), tex: String.raw`\eta(a_*)`, sub: t("Účinnost akrece η(a*), a* ∈ [−1, 1]: 0,0377 (a* = −1) → 0,372 (a* = 1, clamp)."), rows, lines: [{ key: "eta", name: "η", color: "var(--nm-orange)" }] }];
    }
  }
}

// re-export to keep warp memoization referenced (avoids dead-code elimination confusion)
export { warpEnergyExact };
void AU;
void schwarzschildRadius;

const StudioCharts = memo(StudioChartsInner);
export default StudioCharts;
