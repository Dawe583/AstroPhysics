import { useMemo, useState } from "react";
import {
  convertLength, convertMass, jyToAbMag, abMagToJy, magDiffToFluxRatio,
  type LengthUnit, type MassUnit,
} from "@/lib/astro/units";
import { MathFormula } from "@/components/ui/MathFormula";

const LENGTHS: LengthUnit[] = ["m", "km", "AU", "ly", "pc"];
const MASSES: MassUnit[] = ["kg", "g", "Msun", "Mearth", "Mjup"];

function safe(fn: () => number): string {
  try { const v = fn(); return Number.isFinite(v) ? v.toPrecision(8) : "–"; }
  catch (e) { return e instanceof Error ? e.message : "Chyba"; }
}

export default function UnitConverter() {
  const [len, setLen] = useState("1");
  const [fromL, setFromL] = useState<LengthUnit>("pc");
  const [toL, setToL] = useState<LengthUnit>("ly");
  const [mass, setMass] = useState("1");
  const [fromM, setFromM] = useState<MassUnit>("Msun");
  const [toM, setToM] = useState<MassUnit>("kg");
  const [jy, setJy] = useState("3631");

  const lenOut = useMemo(() => safe(() => convertLength(parseFloat(len), fromL, toL)), [len, fromL, toL]);
  const massOut = useMemo(() => safe(() => convertMass(parseFloat(mass), fromM, toM)), [mass, fromM, toM]);
  const magOut = useMemo(() => safe(() => jyToAbMag(parseFloat(jy))), [jy]);

  const sel = "nm-inset rounded-lg px-2 py-1.5 text-sm bg-transparent outline-none";
  const inp = "nm-inset rounded-lg px-3 py-2 text-sm bg-transparent outline-none w-full";

  return (
    <div className="grid gap-3 md:grid-cols-3">
      <div className="nm-raised-sm rounded-xl p-4 flex flex-col gap-2">
        <h4 className="font-bold text-sm">Délka — pc / ly / AU / km</h4>
        <input value={len} onChange={(e) => setLen(e.target.value)} type="number" step="any" className={inp} aria-label="Hodnota délky" />
        <div className="flex gap-2">
          <select value={fromL} onChange={(e) => setFromL(e.target.value as LengthUnit)} className={sel} aria-label="Z jednotky">{LENGTHS.map((u) => <option key={u} value={u}>{u}</option>)}</select>
          <span className="text-[var(--nm-muted)]">→</span>
          <select value={toL} onChange={(e) => setToL(e.target.value as LengthUnit)} className={sel} aria-label="Na jednotku">{LENGTHS.map((u) => <option key={u} value={u}>{u}</option>)}</select>
        </div>
        <p className="mono text-sm font-semibold">= {lenOut} {toL}</p>
      </div>
      <div className="nm-raised-sm rounded-xl p-4 flex flex-col gap-2">
        <h4 className="font-bold text-sm">Hmotnost — M☉ / kg</h4>
        <input value={mass} onChange={(e) => setMass(e.target.value)} type="number" step="any" className={inp} aria-label="Hodnota hmotnosti" />
        <div className="flex gap-2">
          <select value={fromM} onChange={(e) => setFromM(e.target.value as MassUnit)} className={sel} aria-label="Z jednotky">{MASSES.map((u) => <option key={u} value={u}>{u}</option>)}</select>
          <span className="text-[var(--nm-muted)]">→</span>
          <select value={toM} onChange={(e) => setToM(e.target.value as MassUnit)} className={sel} aria-label="Na jednotku">{MASSES.map((u) => <option key={u} value={u}>{u}</option>)}</select>
        </div>
        <p className="mono text-sm font-semibold">= {massOut} {toM}</p>
      </div>
      <div className="nm-raised-sm rounded-xl p-4 flex flex-col gap-2">
        <h4 className="font-bold text-sm">Tok ↔ magnituda (AB)</h4>
        <label className="text-xs text-[var(--nm-muted)]">Tok v Jy
          <input value={jy} onChange={(e) => setJy(e.target.value)} type="number" step="any" className={inp} aria-label="Tok v Jy" />
        </label>
        <p className="mono text-sm font-semibold">= {magOut} mag (AB)</p>
        <p className="text-[11px] text-[var(--nm-muted)]">
          <MathFormula tex="m_{\mathrm{AB}}=-2{,}5\log_{10}(F_{\mathrm{Jy}})+8{,}90" label="AB magnituda relation" />
          {" · poměr toků "}
          <MathFormula tex="F_1/F_2=10^{0{,}4\Delta m}" label="AB flux ratio relation" />
          {`: ${safe(() => magDiffToFluxRatio(5))} pro Δm = 5 (100×).`}
        </p>
        <p className="text-[11px] text-[var(--nm-muted)]">Kontrola: 0 mag = {abMagToJy(0).toPrecision(6)} Jy.</p>
      </div>
    </div>
  );
}
