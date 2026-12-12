import { memo } from "react";
import { useMemo, useState } from "react";
import {
  convertLength, convertMass, jyToAbMag, abMagToJy,
  type LengthUnit, type MassUnit,
} from "@/lib/astro/units";
import { useI18n } from "@/lib/i18n/store";

import { MathFormula } from "@/components/ui/MathFormula";
const LENGTHS: LengthUnit[] = ["m", "km", "AU", "ly", "pc"];
const MASSES: MassUnit[] = ["kg", "g", "Msun", "Mearth", "Mjup"];

function safe(fn: () => number, errLabel: string): string {
  try { const v = fn(); return Number.isFinite(v) ? v.toPrecision(8) : "–"; }
  catch (e) { return e instanceof Error ? e.message : errLabel; }
}

function UnitConverterInner() {
  const { t } = useI18n();
  const [len, setLen] = useState("1");
  const [fromL, setFromL] = useState<LengthUnit>("pc");
  const [toL, setToL] = useState<LengthUnit>("ly");
  const [mass, setMass] = useState("1");
  const [fromM, setFromM] = useState<MassUnit>("Msun");
  const [toM, setToM] = useState<MassUnit>("kg");
  const [jy, setJy] = useState("3631");

  const lenOut = useMemo(() => safe(() => convertLength(parseFloat(len), fromL, toL), t("Chyba")), [len, fromL, toL, t]);
  const massOut = useMemo(() => safe(() => convertMass(parseFloat(mass), fromM, toM), t("Chyba")), [mass, fromM, toM, t]);
  const magOut = useMemo(() => safe(() => jyToAbMag(parseFloat(jy)), t("Chyba")), [jy, t]);

  const sel = "nm-inset rounded-lg px-2 py-1.5 text-sm bg-transparent";
  const inp = "nm-inset rounded-lg px-3 py-2 text-sm bg-transparent w-full";

  return (
    <div className="grid gap-3 md:grid-cols-3">
      <div className="nm-raised-sm rounded-xl p-4 flex flex-col gap-2">
        <h4 className="font-bold text-sm">{t("Délka — pc / ly / AU / km")}</h4>
        <input value={len} onChange={(e) => setLen(e.target.value)} type="number" step="any" className={inp} aria-label={t("Hodnota délky")} />
        <div className="flex flex-wrap gap-2">
          <select value={fromL} onChange={(e) => setFromL(e.target.value as LengthUnit)} className={sel} aria-label={t("Z jednotky")}>{LENGTHS.map((u) => <option key={u} value={u}>{u}</option>)}</select>
          <span className="text-[var(--nm-muted)]">→</span>
          <select value={toL} onChange={(e) => setToL(e.target.value as LengthUnit)} className={sel} aria-label={t("Na jednotku")}>{LENGTHS.map((u) => <option key={u} value={u}>{u}</option>)}</select>
        </div>
        <p className="mono text-sm font-semibold" aria-live="polite">= {lenOut} {toL}</p>
      </div>
      <div className="nm-raised-sm rounded-xl p-4 flex flex-col gap-2">
        <h4 className="font-bold text-sm">{t("Hmotnost — M☉ / kg")}</h4>
        <input value={mass} onChange={(e) => setMass(e.target.value)} type="number" step="any" className={inp} aria-label={t("Hodnota hmotnosti")} />
        <div className="flex flex-wrap gap-2">
          <select value={fromM} onChange={(e) => setFromM(e.target.value as MassUnit)} className={sel} aria-label={t("Z jednotky")}>{MASSES.map((u) => <option key={u} value={u}>{u}</option>)}</select>
          <span className="text-[var(--nm-muted)]">→</span>
          <select value={toM} onChange={(e) => setToM(e.target.value as MassUnit)} className={sel} aria-label={t("Na jednotku")}>{MASSES.map((u) => <option key={u} value={u}>{u}</option>)}</select>
        </div>
        <p className="mono text-sm font-semibold" aria-live="polite">= {massOut} {toM}</p>
      </div>
      <div className="nm-raised-sm rounded-xl p-4 flex flex-col gap-2">
        <h4 className="font-bold text-sm">{t("Tok ↔ magnituda (AB)")}</h4>
        <label className="text-xs text-[var(--nm-muted)]">{t("Tok v Jy")}
          <input value={jy} onChange={(e) => setJy(e.target.value)} type="number" step="any" className={inp} aria-label={t("Tok v Jy")} />
        </label>
        <p className="mono text-sm font-semibold" aria-live="polite">= {magOut}&nbsp;mag (AB)</p>
        <div className="min-w-0 overflow-x-auto overscroll-x-contain py-1 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--nm-muted)]">
          <MathFormula tex="m_{AB} = -2.5\log_{10}(F_{Jy}) + 8.90" label="AB magnituda relation" />
        </div>
        <div className="min-w-0 overflow-x-auto overscroll-x-contain py-1 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-[var(--nm-muted)]">
          <MathFormula tex="F_1/F_2 = 10^{-0.4\Delta m}" label="AB flux ratio relation" />
        </div>
        <p className="text-[11px] text-[var(--nm-muted)]">{t("Kontrola: 0\u00A0mag = {jy}\u00A0Jy.", { jy: abMagToJy(0).toPrecision(6) })}</p>
      </div>
    </div>
  );

}

export default memo(UnitConverterInner);
