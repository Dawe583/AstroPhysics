import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard, NeuButton, NeuInput } from "@/components/ui";
import { moonInfo, astroNight, recommendTargets } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

function NightPlannerPanelInner() {
  const { t } = useI18n();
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
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("NOČNÍ PLÁNOVAČ")}</p>
      <h2 className="mt-1 text-xl font-extrabold">{t("Naplánuj pozorovací noc")}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm">{t("Datum")}<input type="date" className="nm-inset mt-1 w-full rounded-xl px-3 py-2" value={dateStr} onChange={(e) => setDateStr(e.currentTarget.value)} /></label>
        <NeuInput label={t("Zeměpisná šířka (°)")} value={lat} onChange={(v) => setLat(v)} />
        <NeuInput label={t("Zeměpisná délka (°E)")} value={lon} onChange={setLon} />
        <div className="flex items-end"><NeuButton onClick={() => { setDateStr(new Date().toISOString().slice(0, 10)); }}>{t("Dnes")}</NeuButton></div>
      </div>
      <div className="mt-4 grid gap-3 xl:grid-cols-3">
        <div className="nm-inset rounded-2xl p-4 text-center">
          <div className="text-4xl">{moon.emoji}</div>
          <p className="mt-1 font-bold">{moon.phaseName}</p>
          <p className="text-xs text-[var(--nm-muted)]">{t("Osvětlení {illumination} % · věk {age} dne", { illumination: (moon.illumination * 100).toFixed(0), age: moon.ageDays.toFixed(1) })}</p>
        </div>
        <div className="nm-inset rounded-2xl p-4">
          <p className="text-xs font-bold text-[var(--nm-muted)]">{t("ASTRONOMICKÁ NOC (−18°)")}</p>
          {!Number.isFinite(night.astroNightHours) ? <p>{t("Zkontroluj datum a souřadnice.")}</p> : night.astroNightHours === 24 ? <p>{t("Slunce zůstává pod −18° celý den (24\u00A0h tmy).")}</p> : night.whiteNight ? <p className="mt-1 font-bold">{t("Bílá noc — Slunce neklesne dost hluboko.")}</p> : <p className="mt-1 text-sm">{t("Soumrak: {time} UTC", { time: night.astroDusk?.toISOString().slice(0, 16).replace("T", " ") ?? "—" })}<br />{t("Rozednění: {time} UTC", { time: night.astroDawn?.toISOString().slice(0, 16).replace("T", " ") ?? "—" })}<br /><b>{t("{hours}\u00A0h tmy", { hours: night.astroNightHours.toFixed(1) })}</b></p>}
        </div>
        <div className="nm-inset rounded-2xl p-4">
          <p className="text-xs font-bold text-[var(--nm-muted)]">{t("SEZÓNNÍ TIPY PRO STŘEDNÍ EVROPU")}</p>
          <ul className="mt-1 space-y-1 text-sm">{tips.map((tip) => <li key={tip.name}><b>{tip.name}</b> <span className="text-xs text-[var(--nm-muted)]">({tip.kind}) — {tip.reason}</span></li>)}</ul>
        </div>
      </div>
      <p className="mt-3 text-xs text-[var(--nm-muted)]">{t("Orientační model: fáze z průměrného lunárního cyklu, ne přesná efemerida. Soumrak bez rovnice času (ta může posunout časy asi o 16 minut). Tipy neověřují výšku cílů ani Měsíce nad obzorem.")}</p>
    </NeuCard>
  );

}

export const NightPlannerPanel = memo(NightPlannerPanelInner);
