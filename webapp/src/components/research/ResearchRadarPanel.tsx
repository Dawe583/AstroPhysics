import { useEffect, useState } from "react";
import { ArrowSquareOut, ArrowClockwise, Sparkle } from "@/lib/icons";
import { EmptyState, NeuBadge, NeuButton, NeuCard } from "@/components/ui";
import { localeTagFor, safeWebUrl } from "@/lib/utils";
import { useI18n } from "@/lib/i18n/store";
import { createTimeoutSignal } from "@/lib/sync/client";

type RadarItem = {
  kind?: string;
  source?: string;
  topic?: string;
  title?: string;
  publishedAt?: string;
  authors?: string[];
  abstract?: string;
  url?: string;
  doi?: string;
  recencyScore?: number;
};

type RadarResponse = { run?: { finishedAt?: string }; items?: RadarItem[]; error?: string };

function dateLabel(value: string | undefined, language: string, missing: string) {
  if (!value) return missing;
  const date = new Date(value);
  return Number.isNaN(date.valueOf()) ? missing : new Intl.DateTimeFormat(localeTagFor(language), { dateStyle: "medium" }).format(date);
}

export default function ResearchRadarPanel() {
  const { t, language } = useI18n();
  const [data, setData] = useState<RadarResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = async () => {
    setLoading(true);
    setError("");
    const timeout = createTimeoutSignal();
    try {
      const response = await fetch("/api/research-radar", { signal: timeout.signal });
      const result: RadarResponse = await response.json();
      if (!response.ok) throw new Error(result.error || "Radar teď není dostupný.");
      setData(result);
    } catch (cause) {
      // Cross-realm: abort reason constructs may not pass instanceof DOMException, so also accept Error with abort name.
      const isTimeoutAbort = (cause instanceof DOMException || cause instanceof Error) && (cause.name === "AbortError" || cause.name === "TimeoutError");
      setError(isTimeoutAbort ? "Požadavek vypršel. Zkus to prosím znovu." : cause instanceof Error ? cause.message : "Radar teď není dostupný.");
    } finally {
      timeout.cleanup();
      setLoading(false);
    }
  };

  useEffect(() => { void refresh(); }, []);

  const items = [...(data?.items ?? [])].sort((a, b) => Date.parse(b.publishedAt ?? "") - Date.parse(a.publishedAt ?? ""));

  return (
    <div>
      <NeuCard variant="raised-lg" className="mb-6 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1"><Sparkle size={16} className="text-[var(--nm-accent)]" /><h2 className="font-semibold">{t("Astro Research Radar")}</h2></div>
            <p className="text-xs text-[var(--nm-muted)]">{t("Denní přehled nových vědeckých publikací a zpráv z primárních zdrojů.")}</p>
            <p className="mt-2 text-[11px] text-[var(--nm-muted)]">{t("Poslední běh: {date} · výstup z Apify Datasetu", { date: dateLabel(data?.run?.finishedAt, language, t("Datum neuvedeno")) })}</p>
          </div>
          <NeuButton size="sm" icon={ArrowClockwise} onClick={() => void refresh()} disabled={loading}>
            {loading ? t("Načítám…") : t("Obnovit")}
          </NeuButton>
        </div>
      </NeuCard>

      {error && <NeuCard variant="raised" className="mb-4 p-4 text-sm">{t(error)}</NeuCard>}
      {!loading && !error && items.length === 0 && <EmptyState icon={Sparkle} text={t("Radar zatím nemá žádné výsledky.")} />}
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item, index) => {
          const safeUrl = safeWebUrl(item.url);
          return (
          <NeuCard key={`${item.doi ?? item.url ?? item.title}-${index}`} variant="raised" className="p-5 flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <NeuBadge tone={item.kind === "science_news" ? "green" : "blue"}>{item.source || t("Vědecký zdroj")}</NeuBadge>
              {item.topic && <NeuBadge tone="neutral">{item.topic}</NeuBadge>}
              <span className="ml-auto text-[11px] text-[var(--nm-muted)]">{dateLabel(item.publishedAt, language, t("Datum neuvedeno"))}</span>
            </div>
            <h3 className="text-sm font-semibold">{item.title || t("Bez názvu")}</h3>
            {item.authors?.length ? <p className="text-xs text-[var(--nm-muted)]">{item.authors.join(", ")}</p> : null}
            {item.abstract && <p className="text-xs leading-relaxed text-[var(--nm-muted)]">{item.abstract}</p>}
            {safeUrl && <a href={safeUrl} target="_blank" rel="noopener noreferrer" className="mt-auto pt-2 text-xs text-[var(--nm-accent)] inline-flex items-center gap-1 hover:underline"><ArrowSquareOut size={12} /> {t("Otevřít primární zdroj")}</a>}
          </NeuCard>
          );
        })}
      </div>
    </div>
  );
}
