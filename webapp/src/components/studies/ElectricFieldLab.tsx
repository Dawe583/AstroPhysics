import { memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { MathText } from "@/components/ui/MathText";
import {
  CHARGE_POSITION_LIMIT_M,
  COULOMB_CONSTANT,
  electricFieldAt,
  FIELD_PRESETS,
  MIN_CHARGE_SEPARATION_M,
  movePointCharge,
  SINGULAR_RADIUS_M,
  type PointCharge,
} from "@/lib/studies/electricField";

const WIDTH = 400;
const HEIGHT = 360;
const PADDING = 28;
const EXTENT = 2;
const GRID_STEPS = 14;
const CHARGE_STEP_M = 0.1;

function toSvg(x: number, y: number) {
  const scale = (WIDTH - PADDING * 2) / (EXTENT * 2);
  return { x: WIDTH / 2 + x * scale, y: HEIGHT / 2 - y * scale };
}

type FieldMapProps = {
  charges: readonly PointCharge[];
  selectedIndex: number;
  probeX: number;
  probeY: number;
  onSelectCharge: (index: number) => void;
  onMoveCharge: (index: number, x: number, y: number) => boolean;
};

const FieldMap = memo(function FieldMap({ charges, selectedIndex, probeX, probeY, onSelectCharge, onMoveCharge }: FieldMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const dragRef = useRef<{ index: number; pointerId: number } | null>(null);
  const pendingRef = useRef<{ index: number; x: number; y: number } | null>(null);
  const frameRef = useRef<number | null>(null);
  const arrows = useMemo(() => {
    const items: { x1: number; y1: number; x2: number; y2: number }[] = [];
    for (let row = 0; row <= GRID_STEPS; row++) {
      for (let col = 0; col <= GRID_STEPS; col++) {
        const x = -EXTENT + (2 * EXTENT * col) / GRID_STEPS;
        const y = EXTENT - (2 * EXTENT * row) / GRID_STEPS;
        if (charges.some((charge) => Math.hypot(x - charge.x, y - charge.y) < 0.24)) continue;
        const field = electricFieldAt(charges, x, y);
        if (field.singular || field.magnitude === null || field.magnitude < 1e-9 || field.x === null || field.y === null) continue;
        const point = toSvg(x, y);
        const length = 5 + 8 * Math.min(1, Math.log10(1 + field.magnitude) / 7);
        const dx = (field.x / field.magnitude) * length;
        const dy = (-field.y / field.magnitude) * length;
        items.push({ x1: point.x - dx * 0.48, y1: point.y - dy * 0.48, x2: point.x + dx * 0.48, y2: point.y + dy * 0.48 });
      }
    }
    return items;
  }, [charges]);
  const cancellation = useMemo(() => {
    if (charges.length !== 2) return null;
    const [first, second] = charges;
    if (first.chargeMicroCoulombs === 0 || second.chargeMicroCoulombs === 0) return null;
    const midpoint = { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 };
    if (first.chargeMicroCoulombs === second.chargeMicroCoulombs) {
      return { kind: "field-point" as const, point: toSvg(midpoint.x, midpoint.y) };
    }
    if (first.chargeMicroCoulombs === -second.chargeMicroCoulombs) {
      const dx = second.x - first.x;
      const dy = second.y - first.y;
      const distance = Math.hypot(dx, dy);
      if (distance < MIN_CHARGE_SEPARATION_M) return null;
      const ux = -dy / distance;
      const uy = dx / distance;
      const bounds = [
        ux === 0 ? Infinity : (EXTENT - Math.abs(midpoint.x)) / Math.abs(ux),
        uy === 0 ? Infinity : (EXTENT - Math.abs(midpoint.y)) / Math.abs(uy),
      ];
      const extent = Math.min(...bounds);
      return { kind: "potential-line" as const, start: toSvg(midpoint.x - ux * extent, midpoint.y - uy * extent), end: toSvg(midpoint.x + ux * extent, midpoint.y + uy * extent) };
    }
    return null;
  }, [charges]);
  const probe = toSvg(probeX, probeY);

  const toModelPoint = useCallback((clientX: number, clientY: number) => {
    const svg = svgRef.current;
    const matrix = svg?.getScreenCTM();
    if (!svg || !matrix) return null;
    const point = svg.createSVGPoint();
    point.x = clientX;
    point.y = clientY;
    const local = point.matrixTransform(matrix.inverse());
    const scale = (WIDTH - PADDING * 2) / (EXTENT * 2);
    return { x: (local.x - WIDTH / 2) / scale, y: (HEIGHT / 2 - local.y) / scale };
  }, []);

  const flushPending = useCallback(() => {
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (pending) onMoveCharge(pending.index, pending.x, pending.y);
  }, [onMoveCharge]);

  const queueMove = useCallback((index: number, clientX: number, clientY: number) => {
    const point = toModelPoint(clientX, clientY);
    if (!point) return;
    pendingRef.current = { index, ...point };
    if (frameRef.current === null) {
      frameRef.current = window.requestAnimationFrame(() => {
        frameRef.current = null;
        const pending = pendingRef.current;
        pendingRef.current = null;
        if (pending) onMoveCharge(pending.index, pending.x, pending.y);
      });
    }
  }, [onMoveCharge, toModelPoint]);

  useEffect(() => () => {
    if (frameRef.current !== null) window.cancelAnimationFrame(frameRef.current);
  }, []);

  const pointerDown = (event: ReactPointerEvent<SVGGElement>, index: number) => {
    if (event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    onSelectCharge(index);
    dragRef.current = { index, pointerId: event.pointerId };
    try { svgRef.current?.setPointerCapture(event.pointerId); } catch { /* Browser may not expose capture for synthetic events. */ }
  };

  const pointerMove = (event: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    event.preventDefault();
    queueMove(drag.index, event.clientX, event.clientY);
  };

  const pointerUp = (event: ReactPointerEvent<SVGSVGElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    queueMove(drag.index, event.clientX, event.clientY);
    flushPending();
    dragRef.current = null;
    try { if (svgRef.current?.hasPointerCapture(event.pointerId)) svgRef.current.releasePointerCapture(event.pointerId); } catch { /* No capture to release. */ }
  };

  const keyMove = (event: ReactKeyboardEvent<SVGGElement>, index: number, charge: PointCharge) => {
    const delta = event.key === "ArrowLeft" ? [-CHARGE_STEP_M, 0]
      : event.key === "ArrowRight" ? [CHARGE_STEP_M, 0]
      : event.key === "ArrowUp" ? [0, CHARGE_STEP_M]
      : event.key === "ArrowDown" ? [0, -CHARGE_STEP_M]
      : null;
    if (!delta) return;
    event.preventDefault();
    onSelectCharge(index);
    onMoveCharge(index, charge.x + delta[0], charge.y + delta[1]);
  };

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="group"
      aria-labelledby="field-map-title field-map-description"
      onPointerMove={pointerMove}
      onPointerUp={pointerUp}
      onPointerCancel={pointerUp}
      className="block h-auto w-full max-w-[420px] mx-auto touch-none rounded-2xl bg-[var(--nm-bg)]"
    >
      <title id="field-map-title">Interaktivní mapa elektrického pole</title>
      <desc id="field-map-description">Šipky ukazují směr výsledného pole. Náboje lze táhnout myší nebo dotykem. Přerušovaná čára značí nulový potenciál u dipólu, kruh značí nulové pole u dvojice stejných nábojů. Po zaměření náboje mění šipky jeho polohu po 0,1 metru.</desc>
      <defs>
        <marker id="field-arrow" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto" markerUnits="userSpaceOnUse">
          <path d="M0,0 L5,2.5 L0,5 Z" fill="var(--nm-accent)" />
        </marker>
      </defs>
      {[0, 1, 2, 3, 4].map((index) => {
        const value = -EXTENT + index;
        const vertical = toSvg(value, 0).x;
        const horizontal = toSvg(0, value).y;
        return <g key={value} stroke="color-mix(in srgb, var(--nm-text) 12%, transparent)" strokeWidth="1" aria-hidden="true">
          <line x1={vertical} x2={vertical} y1={PADDING} y2={HEIGHT - PADDING} />
          <line x1={PADDING} x2={WIDTH - PADDING} y1={horizontal} y2={horizontal} />
        </g>;
      })}
      {cancellation?.kind === "potential-line" && <g aria-label="Kolmý půlící směr dipólu, kde je potenciál nulový" aria-hidden="true">
        <line x1={cancellation.start.x} y1={cancellation.start.y} x2={cancellation.end.x} y2={cancellation.end.y} stroke="var(--nm-accent-2)" strokeWidth="2" strokeDasharray="5 4" />
        <text x={cancellation.start.x + 6} y={cancellation.start.y + 14} fill="var(--nm-accent-2)" fontSize="10">V = 0</text>
      </g>}
      {cancellation?.kind === "field-point" && <g aria-label="Střed mezi stejnými náboji, kde je elektrické pole nulové" aria-hidden="true">
        <circle cx={cancellation.point.x} cy={cancellation.point.y} r="8" fill="var(--nm-bg)" stroke="var(--nm-accent-2)" strokeWidth="2" />
        <text x={cancellation.point.x + 10} y={cancellation.point.y - 8} fill="var(--nm-accent-2)" fontSize="10">E = 0</text>
      </g>}
      <g aria-hidden="true">
        {arrows.map((arrow, index) => <line key={index} x1={arrow.x1} y1={arrow.y1} x2={arrow.x2} y2={arrow.y2} stroke="var(--nm-accent)" strokeWidth="1.5" strokeOpacity="0.72" markerEnd="url(#field-arrow)" />)}
      </g>
      {charges.map((charge, index) => {
        const point = toSvg(charge.x, charge.y);
        const positive = charge.chargeMicroCoulombs > 0;
        const sign = positive ? "+" : "−";
        return <g
          key={index}
          role="button"
          tabIndex={0}
          aria-pressed={selectedIndex === index}
          aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
          aria-label={`Náboj ${index + 1}, ${positive ? "kladný" : "záporný"} ${sign}${Math.abs(charge.chargeMicroCoulombs)} μC, x ${charge.x.toFixed(1)} m, y ${charge.y.toFixed(1)} m. Šipkami ho přesuň po 0,1 m.`}
          onFocus={() => onSelectCharge(index)}
          onClick={() => onSelectCharge(index)}
          onKeyDown={(event) => keyMove(event, index, charge)}
          onPointerDown={(event) => pointerDown(event, index)}
          className="cursor-grab outline-none active:cursor-grabbing"
        >
          <circle cx={point.x} cy={point.y} r="19" fill="transparent" />
          <circle cx={point.x} cy={point.y} r="18" fill="none" stroke={selectedIndex === index ? "var(--nm-accent)" : "transparent"} strokeWidth="2" strokeDasharray={selectedIndex === index ? "3 3" : undefined} />
          <circle cx={point.x} cy={point.y} r="13" fill={positive ? "var(--nm-tone-orange)" : "var(--nm-tone-blue)"} stroke="var(--nm-bg)" strokeWidth="3" />
          <text x={point.x} y={point.y + 4} textAnchor="middle" fill="var(--nm-bg)" fontSize="13" fontWeight="700" pointerEvents="none">{sign}</text>
          <text x={point.x} y={point.y + (index % 2 === 0 ? 27 : -19)} textAnchor="middle" fill="var(--nm-muted)" fontSize="10" pointerEvents="none">{Math.abs(charge.chargeMicroCoulombs)} μC</text>
        </g>;
      })}
      <g stroke="var(--nm-text)" strokeWidth="2" aria-hidden="true">
        <line x1={probe.x - 7} x2={probe.x + 7} y1={probe.y} y2={probe.y} />
        <line x1={probe.x} x2={probe.x} y1={probe.y - 7} y2={probe.y + 7} />
        <circle cx={probe.x} cy={probe.y} r="4" fill="var(--nm-bg)" />
      </g>
      <text x={WIDTH / 2} y={HEIGHT - 5} textAnchor="middle" fill="var(--nm-muted)" fontSize="10" aria-hidden="true">x [m]</text>
      <text x="10" y={HEIGHT / 2} textAnchor="middle" fill="var(--nm-muted)" fontSize="10" transform={`rotate(-90 10 ${HEIGHT / 2})`} aria-hidden="true">y [m]</text>
    </svg>
  );
});

const PresetButtons = memo(function PresetButtons({ preset, onSelect }: { preset: keyof typeof FIELD_PRESETS; onSelect: (key: keyof typeof FIELD_PRESETS) => void }) {
  return <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-3" role="group" aria-label="Konfigurace nábojů">
    {(Object.entries(FIELD_PRESETS) as [keyof typeof FIELD_PRESETS, (typeof FIELD_PRESETS)[keyof typeof FIELD_PRESETS]][]).map(([key, value]) => <button key={key} type="button" onClick={() => onSelect(key)} aria-pressed={preset === key} className={`nm-btn min-h-[44px] rounded-xl px-3 py-2 text-sm font-semibold ${preset === key ? "pressed text-[var(--nm-accent)]" : ""}`}>{value.label}</button>)}
  </div>;
});

function formatNumber(value: number | null, digits = 2) {
  if (value === null) return "—";
  if (Math.abs(value) < 1e-8) return "0";
  return new Intl.NumberFormat("cs-CZ", { maximumSignificantDigits: digits }).format(value);
}

function clonePreset(key: keyof typeof FIELD_PRESETS) {
  return FIELD_PRESETS[key].charges.map((charge) => ({ ...charge }));
}

export function ElectricFieldLab() {
  const [preset, setPreset] = useState<keyof typeof FIELD_PRESETS>("dipole");
  const [charges, setCharges] = useState<readonly PointCharge[]>(() => clonePreset("dipole"));
  const chargesRef = useRef(charges);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [probeX, setProbeX] = useState(0);
  const [probeY, setProbeY] = useState(0.8);
  const [moveMessage, setMoveMessage] = useState("");
  const selectedCharge = charges[selectedIndex] ?? charges[0];
  const result = useMemo(() => electricFieldAt(charges, probeX, probeY), [charges, probeX, probeY]);
  const probeDistance = Math.min(...charges.filter((charge) => charge.chargeMicroCoulombs !== 0).map((charge) => Math.hypot(probeX - charge.x, probeY - charge.y)));
  const nearCharge = Number.isFinite(probeDistance) && probeDistance < 0.12 && !result.singular;
  const fieldCancels = result.magnitude !== null && result.magnitude < 1e-7;
  const potentialCancels = result.potential !== null && Math.abs(result.potential) < 1e-7;

  const setConfiguration = useCallback((key: keyof typeof FIELD_PRESETS) => {
    const next = clonePreset(key);
    chargesRef.current = next;
    setCharges(next);
    setPreset(key);
    setSelectedIndex(0);
    setProbeX(0);
    setProbeY(0.8);
    setMoveMessage("");
  }, []);

  const moveCharge = useCallback((index: number, x: number, y: number) => {
    const next = movePointCharge(chargesRef.current, index, x, y);
    if (!next) {
      setMoveMessage(`Pohyb zastaven. Náboje musí zůstat alespoň ${MIN_CHARGE_SEPARATION_M.toFixed(1)} m od sebe a v mezích ±${CHARGE_POSITION_LIMIT_M.toFixed(1)} m.`);
      return false;
    }
    if (next === chargesRef.current) {
      setMoveMessage("");
      return true;
    }
    chargesRef.current = next;
    setCharges(next);
    setMoveMessage("");
    return true;
  }, []);

  const selectedName = selectedCharge
    ? `${selectedCharge.chargeMicroCoulombs > 0 ? "kladný" : "záporný"} náboj ${selectedIndex + 1}`
    : "náboj";

  const insight = result.singular
    ? <><strong>Bodová singularita.</strong> Měřicí bod leží na náboji v numerické toleranci {new Intl.NumberFormat("cs-CZ", { maximumFractionDigits: 0 }).format(SINGULAR_RADIUS_M * 1e6)} μm; v limitě <MathText text="$r\\to0$" /> nejsou pole ani potenciál bodového náboje definované.</>
    : fieldCancels
      ? <><strong>V tomto bodě se pole ruší:</strong> <MathText text="$\\sum_i \\mathbf{E}_i=\\mathbf{0}$" />. U dvojice stejných kladných nábojů je to střed; potenciál je skalární součet a zůstává kladný.</>
      : potentialCancels
        ? <><strong>Potenciál se ruší, pole ne:</strong> <MathText text="$\\sum_i V_i=0$" /> při <MathText text="$\\sum_i \\mathbf{E}_i\\ne\\mathbf{0}$" />. U dipólu leží tato množina na kolmém půlícím směru; nulová hodnota <MathText text="$V$" /> neznamená nulové pole.</>
        : <>V tomto měřicím bodě se výsledné pole neruší. Nulová místa jsou podle konfigurace izolované body nebo množiny dané symetrií; samotné šipky ukazují pouze směr a relativní velikost pole.</>;

  return (
    <section aria-labelledby="electric-field-heading" className="mt-5 rounded-2xl border border-[color-mix(in_srgb,var(--nm-accent)_24%,transparent)] bg-[var(--nm-bg)] p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--nm-accent)]">TÝDEN 09 · VÝPOČETNÍ LABORATOŘ</p>
          <h3 id="electric-field-heading" className="mt-1 text-base font-semibold">Superpozice elektrického pole</h3>
          <p className="mt-1 max-w-2xl text-xs leading-relaxed text-[var(--nm-muted)]">Táhni náboj myší nebo dotykem. Pro klávesnici vyber náboj a použij šipky nebo posuvníky. Mapa nemá automatický pohyb; při omezené preferenci jsou všechny změny okamžité a bez animace.</p>
        </div>
      </div>

      <PresetButtons preset={preset} onSelect={setConfiguration} />

      <div className="grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(250px,0.8fr)] lg:items-center">
        <div className="min-w-0 overflow-hidden">
          <FieldMap charges={charges} selectedIndex={selectedIndex} probeX={probeX} probeY={probeY} onSelectCharge={setSelectedIndex} onMoveCharge={moveCharge} />
          <div className="mt-2 flex justify-center gap-4 text-[11px] text-[var(--nm-muted)]"><span><span aria-hidden="true" className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[var(--nm-tone-orange)]" />kladný náboj</span><span><span aria-hidden="true" className="mr-1 inline-block h-2.5 w-2.5 rounded-full bg-[var(--nm-tone-blue)]" />záporný náboj</span></div>
        </div>
        <div className="min-w-0 space-y-4">
          <div className="rounded-xl border border-[var(--nm-border)] p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold">Poloha náboje</p>
              <button type="button" onClick={() => setConfiguration(preset)} className="nm-btn min-h-11 rounded-full px-3 py-2 text-xs font-semibold">Vrátit předvolbu</button>
            </div>
            <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label="Vybrat náboj k přesunu">
              {charges.map((charge, index) => <button type="button" key={index} aria-pressed={selectedIndex === index} onClick={() => { setSelectedIndex(index); setMoveMessage(""); }} className={`nm-btn min-h-11 rounded-full px-3 py-2 text-xs font-semibold ${selectedIndex === index ? "pressed text-[var(--nm-accent)]" : ""}`}>
                {`${index + 1}. ${charge.chargeMicroCoulombs > 0 ? "+" : "−"}${Math.abs(charge.chargeMicroCoulombs)} μC`}
              </button>)}
            </div>
            {selectedCharge && <>
              <label className="block text-sm font-medium" htmlFor="charge-position-x">{selectedName}, x = {selectedCharge.x.toFixed(1)} m
                <input id="charge-position-x" aria-label={`Poloha ${selectedName}, osa x v metrech`} type="range" min={-CHARGE_POSITION_LIMIT_M} max={CHARGE_POSITION_LIMIT_M} step={CHARGE_STEP_M} value={selectedCharge.x} onChange={(event) => moveCharge(selectedIndex, Number(event.target.value), selectedCharge.y)} className="mt-1 block min-h-11 w-full accent-[var(--nm-accent)]" />
              </label>
              <label className="block text-sm font-medium" htmlFor="charge-position-y">{selectedName}, y = {selectedCharge.y.toFixed(1)} m
                <input id="charge-position-y" aria-label={`Poloha ${selectedName}, osa y v metrech`} type="range" min={-CHARGE_POSITION_LIMIT_M} max={CHARGE_POSITION_LIMIT_M} step={CHARGE_STEP_M} value={selectedCharge.y} onChange={(event) => moveCharge(selectedIndex, selectedCharge.x, Number(event.target.value))} className="mt-1 block min-h-11 w-full accent-[var(--nm-accent)]" />
              </label>
            </>}
            <p className="mt-1 text-[11px] text-[var(--nm-muted)]">Meze ±{CHARGE_POSITION_LIMIT_M.toFixed(1)} m; minimální rozestup nábojů {MIN_CHARGE_SEPARATION_M.toFixed(1)} m.</p>
            <div role="status" aria-live="polite" data-testid="charge-move-status" className="min-h-5 text-xs text-[var(--nm-tone-orange)]">{moveMessage}</div>
          </div>

          <label className="block text-sm font-medium" htmlFor="electric-probe-x">Poloha měřicího bodu x = {probeX.toFixed(1)} m
            <input id="electric-probe-x" aria-label="Souřadnice měřicího bodu x v metrech" type="range" min="-1.8" max="1.8" step="0.1" value={probeX} onChange={(event) => setProbeX(Number(event.target.value))} className="mt-1 block min-h-11 w-full accent-[var(--nm-accent)]" />
          </label>
          <label className="block text-sm font-medium" htmlFor="electric-probe-y">Poloha měřicího bodu y = {probeY.toFixed(1)} m
            <input id="electric-probe-y" aria-label="Souřadnice měřicího bodu y v metrech" type="range" min="-1.8" max="1.8" step="0.1" value={probeY} onChange={(event) => setProbeY(Number(event.target.value))} className="mt-1 block min-h-11 w-full accent-[var(--nm-accent)]" />
          </label>

          <div className="grid grid-cols-2 gap-2">
            <div className="nm-inset-sm rounded-xl p-3"><p className="text-[11px] text-[var(--nm-muted)]">Eₓ [N/C]</p><p className="mono mt-1 break-all text-sm font-semibold">{formatNumber(result.x)}</p></div>
            <div className="nm-inset-sm rounded-xl p-3"><p className="text-[11px] text-[var(--nm-muted)]">Eᵧ [N/C]</p><p className="mono mt-1 break-all text-sm font-semibold">{formatNumber(result.y)}</p></div>
            <div className="nm-inset-sm rounded-xl p-3"><p className="text-[11px] text-[var(--nm-muted)]">|E| [N/C]</p><p className="mono mt-1 break-all text-sm font-semibold">{formatNumber(result.magnitude)}</p></div>
            <div className="nm-inset-sm rounded-xl p-3"><p className="text-[11px] text-[var(--nm-muted)]">V [V]</p><p className="mono mt-1 break-all text-sm font-semibold">{formatNumber(result.potential)}</p></div>
          </div>
          {nearCharge && <p className="rounded-lg bg-[var(--nm-surface)] p-2 text-xs text-[var(--nm-muted)]">Měřicí bod je blízko náboje: při přibližování roste |E| jako 1/r² a |V| jako 1/r. Přesně na náboji jsou hodnoty nedefinované.</p>}
          <div className="rounded-xl border border-[color-mix(in_srgb,var(--nm-text)_10%,transparent)] p-3 text-xs leading-relaxed text-[var(--nm-muted)]">
            <MathText text={`$\\mathbf{E}=\\sum_i kq_i\\,\\frac{\\mathbf{r}-\\mathbf{r}_i}{|\\mathbf{r}-\\mathbf{r}_i|^3},\\qquad V=\\sum_i k\\frac{q_i}{|\\mathbf{r}-\\mathbf{r}_i|}$`} />
            <p className="mt-2">Použitá konstanta <MathText text="$k$" /> = {new Intl.NumberFormat("cs-CZ", { maximumSignificantDigits: 5 }).format(COULOMB_CONSTANT)} N·m²/C². Pole se sčítá vektorově, potenciál skalárně.</p>
          </div>
          <p data-testid="field-insight" className="rounded-xl border border-[color-mix(in_srgb,var(--nm-accent)_20%,transparent)] p-3 text-xs leading-relaxed text-[var(--nm-muted)]">{insight}</p>
        </div>
      </div>
    </section>
  );
}
