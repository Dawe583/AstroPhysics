import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard, NeuInput, NeuButton } from "@/components/ui";
import { sunRiseSet, moonRiseSet, planetVisibility } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

function EphemerisPanelInner() {
  const { t } = useI18n();
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [lat, setLat] = useState("50.08");
  const [lon, setLon] = useState("14.44");
  const date = useMemo(() => new Date(dateStr + "T12:00:00Z"), [dateStr]);
  const la = lat.trim() ? Number(lat.replace(",", ".")) : Number.NaN;
  const lo = lon.trim() ? Number(lon.replace(",", ".")) : Number.NaN;
  const sun = sunRiseSet(date, la, lo);
  const moon = moonRiseSet(date, la, lo);
  const planets = planetVisibility(date);
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("EFEMERIDY MINI")}</p>
      <h2 className="mt-1 text-xl font-extrabold">{t("Východ / západ + planety")}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="text-sm">{t("Datum")}<input type="date" className="nm-inset mt-1 w-full rounded-xl px-3 py-2" value={dateStr} onChange={(e) => setDateStr(e.currentTarget.value)} /></label>
        <NeuInput label={t("Šířka (°)")} value={lat} onChange={(v) => setLat(v)} />
        <NeuInput label={t("Délka (°E)")} value={lon} onChange={(v) => setLon(v)} />
        <div className="flex items-end"><NeuButton onClick={() => { setLat("50.08"); setLon("14.44"); }}>{t("Praha")}</NeuButton></div>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <div className="nm-inset rounded-2xl p-4 text-sm"><b>☀️ {t("Slunce")}:</b> {t("východ")} {sun.rise} · {t("západ")} {sun.set}<br /><span className="text-xs text-[var(--nm-muted)]">{sun.note}</span></div>
        <div className="nm-inset rounded-2xl p-4 text-sm"><b>🌙 {t("Měsíc")}:</b> {t("východ")} {moon.rise} · {t("západ")} {moon.set}<br /><span className="text-xs text-[var(--nm-muted)]">{moon.note}</span></div>
      </div>
      <ul className="mt-3 space-y-1.5 text-sm">{planets.map((p) => <li key={p.planet} className="nm-inset rounded-xl px-3 py-2"><b>{p.planet}:</b> {p.status} <span className="text-xs text-[var(--nm-muted)]">— {p.tip}</span></li>)}</ul>
      <p className="mt-2 text-xs text-[var(--nm-muted)]">{t("Slunce: hrubý odhad v UTC pro rovný obzor, ne přesná efemerida. Časy Měsíce a aktuální viditelnost planet zde nepočítáme.")}</p>
    </NeuCard>
  );

}

export const EphemerisPanel = memo(EphemerisPanelInner);
