import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard, NeuInput } from "@/components/ui";
import { scoreObserving, quoteForDate, apodArchiveUrl } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";

function WeatherScoringWidgetInner() {
  const { t } = useI18n();
  const [cloud, setCloud] = useState("20");
  const [wind, setWind] = useState("12");
  const [hum, setHum] = useState("55");
  const [temp, setTemp] = useState("8");
  const [seeing, setSeeing] = useState("3");
  const num = (v: string): number => (v.trim() === "" || Number.isNaN(Number(v)) ? Number.NaN : Number(v));
  const r = useMemo(() => scoreObserving({ cloudPct: num(cloud), windKmh: num(wind), humidityPct: num(hum), tempC: num(temp), seeing: num(seeing) }), [cloud, wind, hum, temp, seeing]);
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("POČASÍ PRO POZOROVÁNÍ")}</p>
      <h2 className="mt-1 text-lg font-extrabold">{t("Skóre noci: {score} / 100 — {grade}", { score: String(r.score), grade: r.grade })}</h2>
      <div className="mt-3 grid gap-3 sm:grid-cols-5">
        <NeuInput label={t("Oblačnost %")} value={cloud} onChange={(v) => setCloud(v)} />
        <NeuInput label={t("Vítr km/h")} value={wind} onChange={(v) => setWind(v)} />
        <NeuInput label={t("Vlhkost %")} value={hum} onChange={(v) => setHum(v)} />
        <NeuInput label={t("Teplota °C")} value={temp} onChange={(v) => setTemp(v)} />
        <NeuInput label={t("Seeing 1–5")} value={seeing} onChange={(v) => setSeeing(v)} />
      </div>
      <p className="mt-2 text-sm"><b>{r.advice}</b></p>
      <ul className="mt-1 text-xs text-[var(--nm-muted)]">{r.breakdown.map((b) => <li key={b}>{b}</li>)}</ul>
      <p className="mt-2 text-xs text-[var(--nm-muted)]">{t("Zadej aktuální podmínky ručně — výchozí hodnoty jsou ukázkové. Skóre je orientační heuristika, ne předpověď počasí.")}</p>
    </NeuCard>
  );
}

export function QuoteApodWidget() {
  const { t } = useI18n();
  const today = useMemo(() => new Date(), []);
  const q = quoteForDate(today);
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("INSPIRACE DNE")}</p>
      <blockquote className="mt-2 text-sm italic">„{q.text}“ <span className="not-italic text-xs text-[var(--nm-muted)]">— {q.author}</span></blockquote>
      <p className="mt-1 text-xs text-[var(--nm-muted)]">{t("Citát z vestavěného seznamu (rotuje podle data).")}</p>
      <a href={apodArchiveUrl(today)} target="_blank" rel="noreferrer" className="nm-btn mt-3 inline-flex min-h-[44px] items-center justify-center rounded-2xl px-5 py-2.5 text-sm font-medium">{t("APOD dneška ↗")}</a>
    </NeuCard>
  );

}

export const WeatherScoringWidget = memo(WeatherScoringWidgetInner);
