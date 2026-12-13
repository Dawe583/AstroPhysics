import { memo, useId, useState } from "react";
import { NeuCard } from "@/components/ui";
import { quickConvert, type QuickQuantity } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

const KINDS = [
  { id: "length-km", label: "Délka (km → AU/ly/pc)" },
  { id: "angle-deg", label: "Úhel (° → ′/″/rad)" },
  { id: "time-day", label: "Čas (dny → h/roky/s)" },
  { id: "wave-nm", label: "Vlna (nm → eV/Hz)" },
] as const satisfies readonly { id: QuickQuantity; label: string }[];

function UnitsQuickBarInner() {
  const { t, language } = useI18n();
  const [kind, setKind] = useState<QuickQuantity>("length-km");
  const [val, setVal] = useState("1");
  const rows = quickConvert(kind, val);
  const outputId = useId();
  const invalid = rows[0]?.invalid;
  return (
    <NeuCard className="mt-8 p-4 sm:mt-10 sm:p-7">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("JEDNOTKY · QUICK-BAR")}</p>
      <h2 className="mt-1 text-lg font-extrabold">{t("Rychlý převodník")}</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <label className="min-w-0 text-sm">{t("Veličina")}
          <select className="nm-inset mt-2 w-full rounded-xl px-3 py-2.5" value={kind} onChange={(e) => setKind(e.target.value as QuickQuantity)}>
            {KINDS.map((k) => <option key={k.id} value={k.id}>{t(k.label)}</option>)}
          </select>
        </label>
        <label className="min-w-0 text-sm">{t("Hodnota")}
          <input className="nm-inset mt-2 w-full rounded-xl px-3 py-2.5 mono" value={val}
            aria-invalid={invalid} aria-describedby={invalid ? outputId : undefined}
            onChange={(e) => setVal(e.currentTarget.value)} />
        </label>
      </div>
      <div id={outputId} role="status" aria-atomic="true">
        <ul className="mt-5 space-y-2 text-sm">
          {rows.map((row) => (
            <li key={row.label} className="nm-inset rounded-xl px-4 py-2.5">
              <b>{t(row.label)}:</b>{" "}
              {row.invalid ? t(row.value) : <span className="mono">{language === "cs" ? row.value.replace(".", ",") : row.value}</span>}
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 text-xs text-[var(--nm-muted)]">{t("Výsledky se aktualizují okamžitě po změně hodnoty.")}</p>
    </NeuCard>
  );
}

export const UnitsQuickBar = memo(UnitsQuickBarInner);
