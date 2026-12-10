import { useMemo, useState } from "react";
import { MathText } from "@/components/ui/MathText";
import { COULOMB_CONSTANT, electricFieldAt, FIELD_PRESETS, type PointCharge } from "@/lib/studies/electricField";

const WIDTH = 400;
const HEIGHT = 360;
const PADDING = 28;
const EXTENT = 2;
const GRID_STEPS = 14;

function toSvg(x: number, y: number) {
  const scale = (WIDTH - PADDING * 2) / (EXTENT * 2);
  return { x: WIDTH / 2 + x * scale, y: HEIGHT / 2 - y * scale };
}

function FieldMap({ charges, probeX, probeY }: { charges: readonly PointCharge[]; probeX: number; probeY: number }) {
  const arrows = useMemo(() => {
    const items: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let row = 0; row <= GRID_STEPS; row++) {
      for (let col = 0; col <= GRID_STEPS; col++) {
        const x = -EXTENT + (2 * EXTENT * col) / GRID_STEPS;
        const y = EXTENT - (2 * EXTENT * row) / GRID_STEPS;
        const nearCharge = charges.some((charge) => Math.hypot(x - charge.x, y - charge.y) < 0.24);
        if (nearCharge) continue;
        const field = electricFieldAt(charges, x, y);
        if (field.magnitude < 1e-9) continue;
        const point = toSvg(x, y);
        const length = 5 + 8 * Math.min(1, Math.log10(1 + field.magnitude) / 7);
        const norm = Math.hypot(field.x, field.y);
        const dx = (field.x / norm) * length;
        const dy = (-field.y / norm) * length;
        items.push({ x1: point.x - dx * 0.48, y1: point.y - dy * 0.48, x2: point.x + dx * 0.48, y2: point.y + dy * 0.48 });
      }
    }
    return items;
  }, [charges]);
  const probe = toSvg(probeX, probeY);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-labelledby="field-map-title field-map-description" className="block h-auto w-full max-w-[420px] mx-auto rounded-2xl bg-[var(--nm-bg)]">
      <title id="field-map-title">Mapa elektrického pole bodových nábojů</title>
      <desc id="field-map-description">Šipky ukazují směr a relativní velikost výsledného pole. Kladné náboje jsou oranžové, záporné modré, měřicí bod je bílý křížek.</desc>
      <defs>
        <marker id="field-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M0,0 L5,2.5 L0,5 Z" fill="var(--nm-accent)" />
        </marker>
      </defs>
      {[0, 1, 2, 3, 4].map((index) => {
        const value = -EXTENT + index;
        const vertical = toSvg(value, 0).x;
        const horizontal = toSvg(0, value).y;
        return <g key={value} stroke="color-mix(in srgb, var(--nm-text) 12%, transparent)" strokeWidth="1">
          <line x1={vertical} x2={vertical} y1={PADDING} y2={HEIGHT - PADDING} />
          <line x1={PADDING} x2={WIDTH - PADDING} y1={horizontal} y2={horizontal} />
        </g>;
      })}
      <g aria-hidden="true">
        {arrows.map((arrow, index) => <line key={index} x1={arrow.x1} y1={arrow.y1} x2={arrow.x2} y2={arrow.y2} stroke="var(--nm-accent)" strokeWidth="1.5" strokeOpacity="0.72" markerEnd="url(#field-arrow)" />)}
      </g>
      {charges.map((charge, index) => {
        const point = toSvg(charge.x, charge.y);
        const positive = charge.chargeMicroCoulombs > 0;
        return <g key={`${charge.x}-${charge.chargeMicroCoulombs}`}>
          <circle cx={point.x} cy={point.y} r="13" fill={positive ? "var(--nm-tone-orange)" : "var(--nm-tone-blue)"} stroke="var(--nm-bg)" strokeWidth="3" />
          <text x={point.x} y={point.y + 4} textAnchor="middle" fill="var(--nm-bg)" fontSize="13" fontWeight="700">{positive ? "+" : "−"}</text>
          <text x={point.x} y={point.y + (index % 2 === 0 ? 27 : -19)} textAnchor="middle" fill="var(--nm-muted)" fontSize="10">{Math.abs(charge.chargeMicroCoulombs)} μC</text>
        </g>;
      })}
      <g stroke="var(--nm-text)" strokeWidth="2" aria-hidden="true">
        <line x1={probe.x - 7} x2={probe.x + 7} y1={probe.y} y2={probe.y} />
        <line x1={probe.x} x2={probe.x} y1={probe.y - 7} y2={probe.y + 7} />
        <circle cx={probe.x} cy={probe.y} r="4" fill="var(--nm-bg)" />
      </g>
      <text x={WIDTH / 2} y={HEIGHT - 5} textAnchor="middle" fill="var(--nm-muted)" fontSize="10">x [m]</text>
      <text x="10" y={HEIGHT / 2} textAnchor="middle" fill="var(--nm-muted)" fontSize="10" transform={`rotate(-90 10 ${HEIGHT / 2})`}>y [m]</text>
    </svg>
  );
}

function formatNumber(value: number, digits = 2) {
  if (Math.abs(value) < 1e-8) return "0";
  return new Intl.NumberFormat("cs-CZ", { maximumSignificantDigits: digits }).format(value);
}

export function ElectricFieldLab() {
  const [preset, setPreset] = useState<keyof typeof FIELD_PRESETS>("dipole");
  const [probeX, setProbeX] = useState(0);
  const [probeY, setProbeY] = useState(0.8);
  const charges = FIELD_PRESETS[preset].charges;
  const result = electricFieldAt(charges, probeX, probeY);
  const closeToCharge = charges.some((charge) => Math.hypot(probeX - charge.x, probeY - charge.y) < 0.12);

  return (
    <section aria-labelledby="electric-field-heading" className="mt-5 rounded-2xl border border-[color-mix(in_srgb,var(--nm-accent)_24%,transparent)] bg-[var(--nm-bg)] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--nm-accent)]">TÝDEN 09 · VÝPOČETNÍ LABORATOŘ</p>
          <h3 id="electric-field-heading" className="mt-1 text-base font-semibold">Superpozice elektrického pole</h3>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--nm-muted)]">Porovnej pole <MathText text="$\\mathbf{E}$" /> s potenciálem <MathText text="$V$" />. Bílý křížek je měřicí bod; šipky ukazují výsledný směr pole.</p>
        </div>
      </div>

      <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label="Konfigurace nábojů">
        {(Object.entries(FIELD_PRESETS) as [keyof typeof FIELD_PRESETS, (typeof FIELD_PRESETS)[keyof typeof FIELD_PRESETS]][]).map(([key, value]) => <button key={key} type="button" onClick={() => setPreset(key)} aria-pressed={preset === key} className={`nm-btn min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold ${preset === key ? "pressed text-[var(--nm-accent)]" : ""}`}>{value.label}</button>)}
      </div>

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(250px,0.8fr)] lg:items-center">
        <div className="min-w-0 overflow-hidden"><FieldMap charges={charges} probeX={probeX} probeY={probeY} />
          <div className="mt-2 flex justify-center gap-4 text-[11px] text-[var(--nm-muted)]"><span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[var(--nm-tone-orange)]" />kladný náboj</span><span><span className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[var(--nm-tone-blue)]" />záporný náboj</span></div>
        </div>
        <div className="min-w-0 space-y-4">
          <label className="block text-sm font-medium" htmlFor="electric-probe-x">Poloha měřicího bodu x = {probeX.toFixed(1)} m
            <input id="electric-probe-x" aria-label="Souřadnice měřicího bodu x v metrech" type="range" min="-1.8" max="1.8" step="0.1" value={probeX} onChange={(event) => setProbeX(Number(event.target.value))} className="mt-2 block min-h-11 w-full accent-[var(--nm-accent)]" />
          </label>
          <label className="block text-sm font-medium" htmlFor="electric-probe-y">Poloha měřicího bodu y = {probeY.toFixed(1)} m
            <input id="electric-probe-y" aria-label="Souřadnice měřicího bodu y v metrech" type="range" min="-1.8" max="1.8" step="0.1" value={probeY} onChange={(event) => setProbeY(Number(event.target.value))} className="mt-2 block min-h-11 w-full accent-[var(--nm-accent)]" />
          </label>

          <div aria-live="polite" className="grid grid-cols-2 gap-2">
            <div className="nm-inset-sm rounded-xl p-3"><p className="text-[11px] text-[var(--nm-muted)]">Eₓ [N/C]</p><p className="mono mt-1 break-all text-sm font-semibold">{closeToCharge ? "blízko náboje" : formatNumber(result.x)}</p></div>
            <div className="nm-inset-sm rounded-xl p-3"><p className="text-[11px] text-[var(--nm-muted)]">Eᵧ [N/C]</p><p className="mono mt-1 break-all text-sm font-semibold">{closeToCharge ? "blízko náboje" : formatNumber(result.y)}</p></div>
            <div className="nm-inset-sm rounded-xl p-3"><p className="text-[11px] text-[var(--nm-muted)]">|E| [N/C]</p><p className="mono mt-1 break-all text-sm font-semibold">{closeToCharge ? "blízko náboje" : formatNumber(result.magnitude)}</p></div>
            <div className="nm-inset-sm rounded-xl p-3"><p className="text-[11px] text-[var(--nm-muted)]">V [V]</p><p className="mono mt-1 break-all text-sm font-semibold">{closeToCharge ? "blízko náboje" : formatNumber(result.potential)}</p></div>
          </div>
          <div className="rounded-xl border border-[color-mix(in_srgb,var(--nm-text)_10%,transparent)] p-3 text-xs leading-relaxed text-[var(--nm-muted)]">
            <MathText text={`$\\mathbf{E}=\\sum_i k\\,q_i\\,\\frac{\\mathbf{r}-\\mathbf{r}_i}{|\\mathbf{r}-\\mathbf{r}_i|^3},\\qquad V=\\sum_i k\\,\\frac{q_i}{|\\mathbf{r}-\\mathbf{r}_i|}$`} />
            <p className="mt-2">Použitá konstanta <MathText text="$k$" /> = {new Intl.NumberFormat("cs-CZ", { maximumSignificantDigits: 5 }).format(COULOMB_CONSTANT)} N·m²/C². Pole je vektorový součet, potenciál skalární součet.</p>
          </div>
          {preset !== "single" && <p className="text-xs leading-relaxed text-[var(--nm-muted)]">V dipólu může být potenciál nulový i tam, kde je pole nenulové. U dvou kladných nábojů se ve středu naopak pole vyruší a potenciál zůstává kladný.</p>}
        </div>
      </div>
    </section>
  );
}
