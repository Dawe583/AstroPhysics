import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard, NeuInput } from "@/components/ui";
import { searchLines, redshifted, redshiftFromObserved, SPECTRAL_LINES } from "@/lib/surge";

const ELEMENTS = ["vše", ...Array.from(new Set(SPECTRAL_LINES.map((l) => l.element)))];

function SpectralLinesPanelInner() {
  const [q, setQ] = useState("");
  const [el, setEl] = useState("vše");
  const [z, setZ] = useState("0.05");
  const [obs, setObs] = useState("689.1");
  const zNum = Number(z.replace(",", "."));
  const obsNum = Number(obs.replace(",", "."));
  const zValid = z.trim() !== "" && Number.isFinite(zNum);
  const obsValid = obs.trim() !== "" && Number.isFinite(obsNum);
  const rows = useMemo(() => searchLines(q, el), [q, el]);
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">SPEKTRALNÍ ČÁRY</p>
      <h2 className="mt-1 text-xl font-extrabold">Databáze čar + redshift</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <NeuInput label="Hledat (název, prvek, poznámka)" value={q} onChange={(v) => setQ(v)} placeholder="H-alfa, OIII, Balmer…" />
        <label className="text-sm">Prvek<select className="nm-inset mt-1 min-h-[44px] w-full rounded-xl px-3 py-2 text-[16px]" value={el} onChange={(e) => setEl(e.currentTarget.value)}>{ELEMENTS.map((e) => <option key={e} value={e}>{e}</option>)}</select></label>
        <NeuInput label="Redshift z (posun celé DB)" value={z} onChange={(v) => setZ(v)} />
      </div>
      <div className="ap-table-scroll ap-table-cards mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label="Databáze čar + redshift">
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-[var(--nm-muted)]"><th>Čára</th><th>Prvek</th><th>Lab (nm)</th><th>Pozor. při z={zValid ? zNum : "neplatné"} (nm)</th><th>Poznámka</th></tr></thead>
          <tbody>{rows.map((l) => <tr key={l.id} className="border-t border-black/5"><td data-label="Čára" className="py-1.5 font-bold">{l.label}</td><td data-label="Prvek">{l.element}</td><td data-label="Lab (nm)" className="mono">{l.lambdaNm >= 10000 ? l.lambdaNm.toExponential(2) : l.lambdaNm.toFixed(3)}</td><td data-label="Pozorováno (nm)" className="mono">{!zValid ? "—" : l.lambdaNm >= 10000 ? redshifted(l.lambdaNm, zNum).toExponential(3) : redshifted(l.lambdaNm, zNum).toFixed(2)}</td><td data-label="Poznámka" className="text-xs text-[var(--nm-muted)]">{l.note}</td></tr>)}</tbody>
        </table>
        {rows.length === 0 && <p className="py-4 text-sm text-[var(--nm-muted)]">Nic nenalezeno — zkus jiný dotaz.</p>}
      </div>
      <div className="nm-inset mt-4 rounded-2xl p-4 text-sm">
        <b>Redshift z pozorované délky:</b> H-alfa lab 656.28 nm, pozorováno{" "}
        <input className="nm-inset mono min-h-[44px] w-24 rounded-lg px-2 py-1 text-[16px]" value={obs} onChange={(e) => setObs(e.currentTarget.value)} aria-label="Pozorovaná vlnová délka H-alfa v nm" /> nm →{" "}
        <b>z = {obsValid ? redshiftFromObserved(656.28, obsNum).toFixed(4) : "neplatné"}</b>
      </div>
    </NeuCard>
  );

}

export const SpectralLinesPanel = memo(SpectralLinesPanelInner);
