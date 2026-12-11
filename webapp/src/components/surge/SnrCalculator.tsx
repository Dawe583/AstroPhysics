import { memo } from "react";
import { useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { NeuCard, NeuInput } from "@/components/ui";
import { springTap } from "@/lib/motion";
import { calcSnr, exposureForSnr } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

const parseNumber = (value: string) => value.trim() ? Number(value.replace(",", ".")) : Number.NaN;
const formatNumber = (value: number, digits: number) => Number.isFinite(value) ? value.toFixed(digits) : "—";

function TactileValue({ value }: { value: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      key={value}
      initial={reduce ? false : { y: 5, scale: 0.97 }}
      animate={{ y: 0, scale: 1 }}
      transition={springTap}
      className="tnum inline-block"
    >
      {value}
    </motion.span>
  );
}

function SnrCalculatorInner() {
  const { t } = useI18n();
  const reduce = useReducedMotion();
  const fieldGrow = reduce ? undefined : "transition-transform duration-150 ease-out focus-within:scale-[1.01]";
  const [mag, setMag] = useState("18");
  const [m0, setM0] = useState("20");
  const [exp, setExp] = useState("60");
  const [frames, setFrames] = useState("10");
  const [ext, setExt] = useState("0.2");
  const r = useMemo(() => calcSnr({ mag: parseNumber(mag), m0: parseNumber(m0), exposureS: parseNumber(exp), frames: parseNumber(frames), extinctionMag: parseNumber(ext) }), [mag, m0, exp, frames, ext]);
  const need = exposureForSnr(parseNumber(mag), parseNumber(m0), 10, parseNumber(ext));
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("MAGNITUDA / SNR")}</p>
      <h2 className="mt-1 text-xl font-extrabold">{t("Expoziční kalkulačka")}</h2>
      <p className="mt-2 text-xs text-[var(--nm-muted)]">{t("Idealizovaný model: pouze Poissonův šum zdroje. Nezahrnuje pozadí oblohy, čtecí šum, temný proud ani systematické chyby. M₀ musí odpovídat stejnému modelu a přístroji; nejde o skutečný expoziční plán.")}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <NeuInput className={fieldGrow} label={t("Mag objektu")} value={mag} onChange={(v) => setMag(v)} />
        <NeuInput className={fieldGrow} label={t("M₀ (1\u00A0s, SNR 5)")} value={m0} onChange={(v) => setM0(v)} />
        <NeuInput className={fieldGrow} label={t("Expozice (s)")} value={exp} onChange={(v) => setExp(v)} />
        <NeuInput className={fieldGrow} label={t("Počet snímků")} value={frames} onChange={(v) => setFrames(v)} />
        <NeuInput className={fieldGrow} label={t("Extinkce (mag)")} value={ext} onChange={(v) => setExt(v)} />
      </div>
      <div className="mt-4 grid gap-3 lg:grid-cols-3 text-sm">
        <div className="nm-inset rounded-2xl p-4"><p className="text-xs text-[var(--nm-muted)]">{t("SNR (1 snímek)")}</p><p className="text-2xl font-extrabold"><TactileValue value={formatNumber(r.snr, 1)} /></p></div>
        <div className="nm-inset rounded-2xl p-4"><p className="text-xs text-[var(--nm-muted)]">{t("SNR po stacku")}</p><p className="text-2xl font-extrabold"><TactileValue value={formatNumber(r.stackedSnr, 1)} /></p></div>
        <div className="nm-inset rounded-2xl p-4"><p className="text-xs text-[var(--nm-muted)]">{t("Limitní mag stacku (SNR 5)")}</p><p className="text-2xl font-extrabold"><TactileValue value={formatNumber(r.limitingMag, 2)} /></p></div>
      </div>
      <p className="mt-3 text-sm"><b>{r.verdict}</b></p>
      <p className="mt-1 text-xs text-[var(--nm-muted)]">{t("Modelová expozice pro SNR 10 v jednom snímku: {value}\u00A0s.", { value: Number.isFinite(need) ? need.toPrecision(3) : "—" })}</p>
    </NeuCard>
  );

}

export const SnrCalculator = memo(SnrCalculatorInner);
