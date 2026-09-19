import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard } from "@/components/ui";
import { quickConvert } from "@/lib/surge";

const KINDS = [
  { id: "length-km", label: "Délka (km → AU/ly/pc)" },
  { id: "angle-deg", label: "Úhel (° → ′/″/rad)" },
  { id: "time-day", label: "Čas (dny → h/roky/s)" },
  { id: "wave-nm", label: "Vlna (nm → eV/Hz)" },
] as const;

function UnitsQuickBarInner() {
  const [kind, setKind] = useState<(typeof KINDS)[number]["id"]>("length-km");
  const [val, setVal] = useState("1");
  const res = useMemo(() => quickConvert(kind, Number(val.replace(",", ".")) || Number.NaN), [kind, val]);
  return (
    <NeuCard className="mt-10 p-7">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-teal-600">JEDNOTKY · QUICK-BAR</p>
      <h2 className="mt-1 text-lg font-extrabold">Rychlý převodník</h2>
      <div className="mt-4 grid gap-5 sm:grid-cols-2">
        <label className="text-sm">Veličina<select className="nm-inset mt-2 w-full rounded-xl px-3 py-2.5" value={kind} onChange={(e) => setKind(e.target.value as typeof kind)}>{KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}</select></label>
        <label className="text-sm">Hodnota<input className="nm-inset mt-2 w-full rounded-xl px-3 py-2.5 mono" value={val} onChange={(e) => setVal(e.currentTarget.value)} /></label>
      </div>
      <ul className="mt-5 space-y-2 text-sm">{res.map((r) => <li key={r.label} className="nm-inset rounded-xl px-4 py-2.5"><b>{r.label}:</b> <span className="mono">{r.value}</span></li>)}</ul>
      <p className="mt-2 text-xs text-[var(--nm-muted)]">Integrátor: vlož <code>&lt;UnitsQuickBar /&gt;</code> do „Dnes“ panelu v Overview.</p>
    </NeuCard>
  );

}

export const UnitsQuickBar = memo(UnitsQuickBarInner);
