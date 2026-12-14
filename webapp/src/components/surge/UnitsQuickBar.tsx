import { memo, useId, useMemo, useState } from "react";
import { NeuCard } from "@/components/ui";
import { quickConvert } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

const KINDS = [
  { id: "length-km", label: "Délka (km → AU/ly/pc)" },
  { id: "angle-deg", label: "Úhel (° → ′/″/rad)" },
  { id: "time-day", label: "Čas (dny → h/roky/s)" },
  { id: "wave-nm", label: "Vlna (nm → eV/Hz)" },
] as const;

function UnitsQuickBarInner() {
  const { t } = useI18n();
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("length-km");
  const [val, setVal] = useState("1");
  const res = useMemo(() => quickConvert(kind, val), [kind, val]);
  const resultId = useId();
  const invalid = res[0]?.invalid;
  return (
    <NeuCard className="mt-8 p-7 sm:mt-10">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("JEDNOTKY · QUICK-BAR")}</p>
      <h2 className="mt-1 text-lg font-extrabold">{t("Rychlý převodník")}</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <label className="text-sm">{t("Veličina")}<select className="nm-inset mt-2 w-full rounded-xl px-3 py-2.5" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>{KINDS.map((k) => <option key={k.id} value={k.id}>{t(k.label)}</option>)}</select></label>
        <label className="text-sm">{t("Hodnota")}
          <input className="nm-inset mt-2 w-full rounded-xl px-3 py-2.5 mono" value={val}
            aria-invalid={invalid} aria-describedby={invalid ? resultId : undefined}
            onChange={(e) => setVal(e.currentTarget.value)} />
        </label>
      </div>
      <ul id={resultId} aria-live="polite" aria-atomic="true" className="mt-5 space-y-2 text-sm">
        {res.map((r) => (
          <li key={r.label} className="nm-inset rounded-xl px-4 py-2.5">
            <b>{r.invalid ? t(r.label) : r.label}:</b>{" "}
            <span className="mono">{r.invalid ? t(r.value) : r.value}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-[var(--nm-muted)]">{t("Výsledky se aktualizují okamžitě po změně hodnoty.")}</p>
    </NeuCard>
  );

}

export const UnitsQuickBar = memo(UnitsQuickBarInner);
