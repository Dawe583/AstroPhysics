import { useMemo, useState } from "react";
import { NeuCard } from "@/components/ui";
import { ISS_PRESET, EXTRA_PRESETS, orbitalPeriodMin, orbitalVelocityKmS, orbitsPerDay, predictPasses } from "@/lib/surge";

const ALL = [ISS_PRESET, ...EXTRA_PRESETS];

export function SatellitePanel() {
  const [idx, setIdx] = useState(0);
  const sat = ALL[idx];
  const period = orbitalPeriodMin(sat.altitudeKm);
  const vel = orbitalVelocityKmS(sat.altitudeKm);
  const perDay = orbitsPerDay(sat.altitudeKm);
  const passes = useMemo(() => predictPasses(sat, new Date(), 6), [sat]);
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-teal-600">DRUZICE LITE</p>
      <h2 className="mt-1 text-xl font-extrabold">Přelety družic (odhad)</h2>
      <label className="mt-3 block max-w-sm text-sm">Družice<select className="nm-inset mt-1 w-full rounded-xl px-3 py-2" value={idx} onChange={(e) => setIdx(Number(e.target.value))}>{ALL.map((s, i) => <option key={s.noradId} value={i}>{s.name} (NORAD {s.noradId})</option>)}</select></label>
      <div className="mt-3 grid gap-3 sm:grid-cols-4 text-sm">
        <div className="nm-inset rounded-2xl p-3"><p className="text-xs text-[var(--nm-muted)]">Doba oběhu</p><p className="text-lg font-extrabold">{period.toFixed(1)} min</p></div>
        <div className="nm-inset rounded-2xl p-3"><p className="text-xs text-[var(--nm-muted)]">Rychlost</p><p className="text-lg font-extrabold">{vel.toFixed(2)} km/s</p></div>
        <div className="nm-inset rounded-2xl p-3"><p className="text-xs text-[var(--nm-muted)]">Oběhů / den</p><p className="text-lg font-extrabold">{perDay.toFixed(1)}</p></div>
        <div className="nm-inset rounded-2xl p-3"><p className="text-xs text-[var(--nm-muted)]">Sklon dráhy</p><p className="text-lg font-extrabold">{sat.inclinationDeg.toFixed(1)}°</p></div>
      </div>
      <ul className="mt-3 space-y-1.5 text-sm">{passes.map((p) => <li key={p.passNo} className="nm-inset rounded-xl px-3 py-2">#{p.passNo} <b>{p.startUtc}</b> · ~{p.durationMin} min · max {p.maxElevDeg}° <span className="text-xs text-[var(--nm-muted)]">— {p.note}</span></li>)}</ul>
      <p className="mt-2 text-xs text-[var(--nm-muted)]">Kruhová aproximace bez SGP4 — pro reálné pozorování ověř na heavens-above.com. TLE preset je ilustrativní.</p>
    </NeuCard>
  );
}
