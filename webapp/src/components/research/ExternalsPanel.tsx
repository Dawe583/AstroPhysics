import { memo, useState } from "react";
import { NeuCard, NeuInput, NeuBadge } from "@/components/ui";
import { ArrowSquareOut, MagnifyingGlass, Globe } from "@/lib/icons";
import { buildArxivUrl, buildAdsUrl, buildExoplanetUrl, QUICK_LINKS } from "@/lib/research/externals";
import { useI18n } from "@/lib/i18n/store";

function ExternalsPanelInner() {
  const { t } = useI18n();
  const [q, setQ] = useState("exoplanet atmosphere JWST");
  const query = q.trim() || "astrophysics";

  return (
    <div>
      <NeuCard variant="raised-lg" className="mb-6 p-6 max-sm:px-(--sp-6)">
        <div className="flex items-center gap-2 mb-1">
          <MagnifyingGlass size={16} className="text-[var(--nm-accent)]" weight="bold" />
          <h2 className="font-semibold">{t("Vyhledávací builder")}</h2>
        </div>
        <p className="text-xs text-[var(--nm-muted)] mb-3">
          {t("Jeden dotaz → přímé odkazy do arXiv, NASA ADS a Exoplanet Archive (otevře se v novém panelu).")}
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <NeuInput icon={MagnifyingGlass} placeholder={t("např. TRAPPIST-1 transmission spectrum")} ariaLabel={t("Dotaz pro arXiv, ADS a Exoplanet Archive")} value={q} onChange={setQ} className="flex-1" />
        </div>
        <div className="grid gap-3 md:grid-cols-3 mt-4">
          <a href={buildArxivUrl(query)} target="_blank" rel="noopener noreferrer" className="nm-raised-sm rounded-2xl p-4 max-sm:px-(--sp-4) flex flex-col gap-1 hover:scale-[1.02] transition-transform">
            <NeuBadge tone="red" className="max-sm:px-(--sp-3)">arXiv</NeuBadge>
            <span className="text-sm font-semibold flex items-center gap-1">{t("Hledat na arXiv")} <ArrowSquareOut size={12} /></span>
            <span className="text-[11px] text-[var(--nm-muted)] break-all">{buildArxivUrl(query)}</span>
          </a>
          <a href={buildAdsUrl(query)} target="_blank" rel="noopener noreferrer" className="nm-raised-sm rounded-2xl p-4 max-sm:px-(--sp-4) flex flex-col gap-1 hover:scale-[1.02] transition-transform">
            <NeuBadge tone="blue" className="max-sm:px-(--sp-3)">NASA ADS</NeuBadge>
            <span className="text-sm font-semibold flex items-center gap-1">{t("Hledat v ADS")} <ArrowSquareOut size={12} /></span>
            <span className="text-[11px] text-[var(--nm-muted)] break-all">{buildAdsUrl(query)}</span>
          </a>
          <a href={buildExoplanetUrl(query)} target="_blank" rel="noopener noreferrer" className="nm-raised-sm rounded-2xl p-4 max-sm:px-(--sp-4) flex flex-col gap-1 hover:scale-[1.02] transition-transform">
            <NeuBadge tone="green" className="max-sm:px-(--sp-3)">Exoplanet Archive</NeuBadge>
            <span className="text-sm font-semibold flex items-center gap-1">{t("Otevřít archiv (PS tabulka)")} <ArrowSquareOut size={12} /></span>
            <span className="text-[11px] text-[var(--nm-muted)]">{t("Dotaz „{query}“ použij v TAP filtru archive.", { query })}</span>
          </a>
        </div>
      </NeuCard>

      <NeuCard variant="raised" className="p-6 max-sm:px-(--sp-6)">
        <div className="flex items-center gap-2 mb-3">
          <Globe size={16} className="shrink-0 text-[var(--nm-accent)]" aria-hidden="true" />
          <h2 id="research-quick-links" className="font-semibold">{t("Rychlé odkazy")}</h2>
        </div>
        <nav
          aria-labelledby="research-quick-links"
          className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(12rem,30%)),1fr))] gap-x-(--sp-6)"
        >
          {QUICK_LINKS.map(({ label, href, description }, i) => (
            <a
              key={href}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={label}
              aria-describedby={`quick-link-hint-${i}`}
              className="control-target flex items-start justify-between gap-(--sp-2) border-t border-[var(--hairline)] py-(--sp-3) hover:text-[var(--nm-accent)] motion-safe:transition-colors"
            >
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-balance">{label}</span>
                <span id={`quick-link-hint-${i}`} className="block text-[0.8125rem] text-[var(--nm-muted)]">
                  {t(description)}
                </span>
              </span>
              <ArrowSquareOut size={17} className="self-center shrink-0 text-[var(--nm-accent)]" aria-hidden="true" />
            </a>
          ))}
        </nav>
      </NeuCard>
    </div>
  );

}

export default memo(ExternalsPanelInner);
