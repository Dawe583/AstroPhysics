import { memo, useState } from "react";
import { NeuCard, NeuButton, NeuInput, NeuBadge } from "@/components/ui";
import { ArrowSquareOut, MagnifyingGlass, Globe } from "@/lib/icons";
import { buildArxivUrl, buildAdsUrl, buildExoplanetUrl, QUICK_LINKS } from "@/lib/research/externals";

function ExternalsPanelInner() {
  const [q, setQ] = useState("exoplanet atmosphere JWST");
  const query = q.trim() || "astrophysics";

  return (
    <div>
      <NeuCard variant="raised-lg" className="mb-6 p-6">
        <div className="flex items-center gap-2 mb-1">
          <MagnifyingGlass size={16} className="text-[var(--nm-accent)]" weight="bold" />
          <h2 className="font-semibold">Vyhledávací builder</h2>
        </div>
        <p className="text-xs text-[var(--nm-muted)] mb-3">
          Jeden dotaz → přímé odkazy do arXiv, NASA ADS a Exoplanet Archive (otevře se v novém panelu).
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <NeuInput icon={MagnifyingGlass} placeholder="např. TRAPPIST-1 transmission spectrum" ariaLabel="Dotaz pro arXiv, ADS a Exoplanet Archive" value={q} onChange={setQ} className="flex-1" />
        </div>
        <div className="grid gap-3 md:grid-cols-3 mt-4">
          <a href={buildArxivUrl(query)} target="_blank" rel="noopener noreferrer" className="nm-raised-sm rounded-2xl p-4 flex flex-col gap-1 hover:scale-[1.02] transition-transform">
            <NeuBadge tone="red">arXiv</NeuBadge>
            <span className="text-sm font-semibold flex items-center gap-1">Hledat na arXiv <ArrowSquareOut size={12} /></span>
            <span className="text-[11px] text-[var(--nm-muted)] break-all">{buildArxivUrl(query)}</span>
          </a>
          <a href={buildAdsUrl(query)} target="_blank" rel="noopener noreferrer" className="nm-raised-sm rounded-2xl p-4 flex flex-col gap-1 hover:scale-[1.02] transition-transform">
            <NeuBadge tone="blue">NASA ADS</NeuBadge>
            <span className="text-sm font-semibold flex items-center gap-1">Hledat v ADS <ArrowSquareOut size={12} /></span>
            <span className="text-[11px] text-[var(--nm-muted)] break-all">{buildAdsUrl(query)}</span>
          </a>
          <a href={buildExoplanetUrl(query)} target="_blank" rel="noopener noreferrer" className="nm-raised-sm rounded-2xl p-4 flex flex-col gap-1 hover:scale-[1.02] transition-transform">
            <NeuBadge tone="green">Exoplanet Archive</NeuBadge>
            <span className="text-sm font-semibold flex items-center gap-1">Otevřít archiv (PS tabulka) <ArrowSquareOut size={12} /></span>
            <span className="text-[11px] text-[var(--nm-muted)]">Dotaz „{query}“ použij v TAP filtru archive.</span>
          </a>
        </div>
      </NeuCard>

      <NeuCard variant="raised" className="p-6">
        <div className="flex items-center gap-2 mb-3">
          <Globe size={16} className="text-[var(--nm-accent)]" />
          <h2 className="font-semibold">Rychlé odkazy</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_LINKS.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer">
              <NeuButton size="sm" iconRight={ArrowSquareOut}>{l.label}</NeuButton>
            </a>
          ))}
        </div>
      </NeuCard>
    </div>
  );

}

export default memo(ExternalsPanelInner);
