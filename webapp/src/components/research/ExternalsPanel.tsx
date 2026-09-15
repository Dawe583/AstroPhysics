import { useState } from "react";
import { NeuCard, NeuInput, NeuBadge } from "@/components/ui";
import { ArrowSquareOut, MagnifyingGlass, Globe } from "@/lib/icons";
import { buildArxivUrl, buildAdsUrl, buildExoplanetUrl, QUICK_LINKS } from "@/lib/research/externals";

export default function ExternalsPanel() {
  const [q, setQ] = useState("exoplanet atmosphere JWST");
  const query = q.trim() || "astrophysics";

  return (
    <div>
      <NeuCard variant="raised-lg" className="mb-6 p-6">
        <div className="flex items-center gap-2 mb-1">
          <MagnifyingGlass size={16} className="text-teal-600" weight="bold" />
          <h3 className="font-semibold">Vyhledávací builder</h3>
        </div>
        <p className="text-xs text-[var(--nm-muted)] mb-3">
          Jeden dotaz → přímé odkazy do arXiv, NASA ADS a Exoplanet Archive (otevře se v novém panelu).
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <NeuInput icon={MagnifyingGlass} placeholder="např. TRAPPIST-1 transmission spectrum" value={q} onChange={setQ} className="flex-1" />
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
          <Globe size={16} className="text-teal-600" />
          <h3 className="font-semibold">Rychlé odkazy</h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_LINKS.map((l) => (
            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="nm-btn inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-[13px] font-medium">
              <span>{l.label}</span><ArrowSquareOut size={17} weight="bold" aria-hidden="true" />
            </a>
          ))}
        </div>
      </NeuCard>
    </div>
  );
}
