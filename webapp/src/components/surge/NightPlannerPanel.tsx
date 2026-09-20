import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard, NeuButton, NeuInput } from "@/components/ui";
import { moonInfo, astroNight, recommendTargets } from "@/lib/surge";

function NightPlannerPanelInner() {
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [lat, setLat] = useState("49.8");
  const [lon, setLon] = useState("15.5");
  const date = useMemo(() => new Date(dateStr + "T12:00:00Z"), [dateStr]);
  const latNum = lat.trim() ? Number(lat.replace(",", ".")) : Number.NaN;
  const moon = moonInfo(date);
  const night = astroNight(date, latNum, lon.trim() ? Number(lon.replace(",", ".")) : Number.NaN);
  const tips = recommendTargets(date, moon.illumination);
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">NOCNI PLANOVAC</p>
      <h2 className="mt-1 text-xl font-extrabold">Naplánuj pozorovací noc</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-4">
        <label className="text-sm">Datum<input type="date" className="nm-inset mt-1 w-full rounded-xl px-3 py-2" value={dateStr} onChange={(e) => setDateStr(e.currentTarget.value)} /></label>
        <NeuInput label="Zeměpisná šířka (°)" value={lat} onChange={(v) => setLat(v)} />
        <NeuInput label="Zeměpisná délka (°E)" value={lon} onChange={setLon} />
        <div className="flex items-end"><NeuButton onClick={() => { setDateStr(new Date().toISOString().slice(0, 10)); }}>Dnes</NeuButton></div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <div className="nm-inset rounded-2xl p-4 text-center">
          <div className="text-4xl">{moon.emoji}</div>
          <p className="mt-1 font-bold">{moon.phaseName}</p>
          <p className="text-xs text-[var(--nm-muted)]">Osvětlení {(moon.illumination * 100).toFixed(0)} % · věk {moon.ageDays.toFixed(1)} dne</p>
        </div>
        <div className="nm-inset rounded-2xl p-4">
          <p className="text-xs font-bold text-[var(--nm-muted)]">ASTRONOMICKÁ NOC (−18°)</p>
          {!Number.isFinite(night.astroNightHours) ? <p>Zkontroluj datum a souřadnice.</p> : night.astroNightHours === 24 ? <p>Slunce zůstává pod −18° celý den (24 h tmy).</p> : night.whiteNight ? <p className="mt-1 font-bold">Bílá noc — Slunce neklesne dost hluboko.</p> : <p className="mt-1 text-sm">Soumrak: {night.astroDusk?.toISOString().slice(0, 16).replace("T", " ")} UTC<br />Rozednění: {night.astroDawn?.toISOString().slice(0, 16).replace("T", " ")} UTC<br /><b>{night.astroNightHours.toFixed(1)} h tmy</b></p>}
        </div>
        <div className="nm-inset rounded-2xl p-4">
          <p className="text-xs font-bold text-[var(--nm-muted)]">SEZÓNNÍ TIPY PRO STŘEDNÍ EVROPU</p>
          <ul className="mt-1 space-y-1 text-sm">{tips.map((t) => <li key={t.name}><b>{t.name}</b> <span className="text-xs text-[var(--nm-muted)]">({t.kind}) — {t.reason}</span></li>)}</ul>
        </div>
      </div>
      <p className="mt-3 text-xs text-[var(--nm-muted)]">Orientační model: fáze z průměrného lunárního cyklu, ne přesná efemerida. Soumrak bez rovnice času (ta může posunout časy asi o 16 minut). Tipy neověřují výšku cílů ani Měsíce nad obzorem.</p>
    </NeuCard>
  );

}

export const NightPlannerPanel = memo(NightPlannerPanelInner);
