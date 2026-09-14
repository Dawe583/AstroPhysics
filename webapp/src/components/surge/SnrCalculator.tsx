import { useMemo, useState } from "react";
import { NeuCard, NeuInput } from "@/components/ui";
import { calcSnr, exposureForSnr } from "@/lib/surge";

export function SnrCalculator() {
  const [mag, setMag] = useState("18");
  const [m0, setM0] = useState("20");
  const [exp, setExp] = useState("60");
  const [frames, setFrames] = useState("10");
  const [ext, setExt] = useState("0.2");
  const r = useMemo(() => calcSnr({ mag: Number(mag) || 0, m0: Number(m0) || 0, exposureS: Number(exp) || 0, frames: Number(frames) || 1, extinctionMag: Number(ext) || 0 }), [mag, m0, exp, frames, ext]);
  const need = exposureForSnr(Number(mag) || 0, Number(m0) || 0, 10, Number(ext) || 0);
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-teal-600">MAGNITUDA / SNR</p>
      <h2 className="mt-1 text-xl font-extrabold">Expoziční kalkulačka</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-5">
        <NeuInput label="Mag objektu" value={mag} onChange={(v) => setMag(v)} />
        <NeuInput label="M₀ (1 s, SNR 5)" value={m0} onChange={(v) => setM0(v)} />
        <NeuInput label="Expozice (s)" value={exp} onChange={(v) => setExp(v)} />
        <NeuInput label="Počet snímků" value={frames} onChange={(v) => setFrames(v)} />
        <NeuInput label="Extinkce (mag)" value={ext} onChange={(v) => setExt(v)} />
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm">
        <div className="nm-inset rounded-2xl p-4"><p className="text-xs text-[var(--nm-muted)]">SNR (1 snímek)</p><p className="text-2xl font-extrabold">{r.snr.toFixed(1)}</p></div>
        <div className="nm-inset rounded-2xl p-4"><p className="text-xs text-[var(--nm-muted)]">SNR po stacku</p><p className="text-2xl font-extrabold">{r.stackedSnr.toFixed(1)}</p></div>
        <div className="nm-inset rounded-2xl p-4"><p className="text-xs text-[var(--nm-muted)]">Limitní mag</p><p className="text-2xl font-extrabold">{r.limitingMag.toFixed(2)}</p></div>
      </div>
      <p className="mt-3 text-sm"><b>{r.verdict}</b></p>
      <p className="mt-1 text-xs text-[var(--nm-muted)]">Pro SNR 10 v jednom snímku by stačilo cca {Number.isFinite(need) ? need.toFixed(0) : "—"} s.</p>
    </NeuCard>
  );
}
