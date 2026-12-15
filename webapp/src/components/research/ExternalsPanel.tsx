import { memo, useRef, useState } from "react";
import { Copy } from "lucide-react";
import { NeuCard, NeuBadge } from "@/components/ui";
import { ArrowSquareOut, MagnifyingGlass, Globe } from "@/lib/icons";
import { buildArxivUrl, buildAdsUrl, PLANETARY_SYSTEMS_URL, QUICK_LINKS } from "@/lib/research/externals";
import { useI18n } from "@/lib/i18n/store";

function ExternalsPanelInner() {
  const { t } = useI18n();
  const [q, setQ] = useState("exoplanet atmosphere JWST");
  const [copyResult, setCopyResult] = useState<"copied" | "manual" | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const copyRequest = useRef(0);
  const text = q.trim();
  const query = text || "astrophysics";

  async function copyText(button: HTMLButtonElement) {
    const request = ++copyRequest.current;
    setCopyResult(null);
    try {
      await navigator.clipboard.writeText(text);
      if (request === copyRequest.current) setCopyResult("copied");
    } catch {
      if (request !== copyRequest.current) return;
      setCopyResult("manual");
      const input = inputRef.current;
      if (input && document.activeElement === button) {
        const start = q.indexOf(text);
        input.focus();
        input.setSelectionRange(start, start + text.length);
      }
    }
  }

  const sources = [
    {
      label: "arXiv", tone: "red", href: buildArxivUrl(query), title: t("Hledat na arXiv"),
      hint: t("Ve všech polích včetně názvu, autorů a abstraktu."),
    },
    {
      label: "NASA ADS", tone: "blue", href: buildAdsUrl(query), title: t("Hledat v ADS"),
      hint: t("Fráze v názvu, abstraktu nebo klíčových slovech."),
    },
    {
      label: "Exoplanet Archive", tone: "green", href: PLANETARY_SYSTEMS_URL, title: t("Otevřít tabulku PS"),
      hint: t("Název planety vlož do filtru Planet Name, název hvězdy do Host Name."),
    },
  ] as const;

  return (
    <div>
      <NeuCard variant="raised-lg" className="mb-6 p-6 max-sm:px-(--sp-6)">
        <div className="flex items-center gap-2 mb-1">
          <MagnifyingGlass size={16} className="shrink-0 text-[var(--nm-accent)]" weight="bold" aria-hidden="true" />
          <h2 className="font-semibold">{t("Články a data")}</h2>
        </div>
        <p id="research-query-hint" className="text-xs text-[var(--nm-muted)] mb-3">
          {text ? t("Dotaz použijí jen arXiv a ADS. Odkazy se otevřou v novém panelu.")
            : t("Bez dotazu hledají arXiv a ADS výraz „astrophysics“.")}
        </p>
        <div className="grid gap-(--sp-2) sm:grid-cols-[minmax(0,1fr)_auto]">
          <input
            ref={inputRef}
            type="text"
            className="nm-input w-full min-w-0 px-(--sp-3) py-(--sp-2)"
            aria-label={t("Téma nebo název objektu")}
            aria-describedby="research-query-hint"
            placeholder={t("např. TOI-700 d")}
            value={q}
            onChange={event => {
              copyRequest.current++;
              setCopyResult(null);
              setQ(event.target.value);
            }}
          />
          <button
            type="button"
            disabled={!text}
            onClick={event => copyText(event.currentTarget)}
            className="nm-btn rounded-nm-sm max-lg:[@media(min-height:16rem)]:scroll-mb-16 flex items-center justify-center gap-(--sp-2) px-(--sp-3) py-(--sp-2)"
          >
            <Copy size={17} className="shrink-0 text-[var(--nm-accent)]" aria-hidden="true" />
            <span className="text-sm font-medium">{t("Kopírovat text")}</span>
          </button>
        </div>
        <p role="status" className="text-xs text-[var(--nm-muted)] not-empty:mt-2">
          {copyResult === "copied" && t("Zkopírováno ✓")}
          {copyResult === "manual" && t("Zkopíruj ručně.")}
        </p>
        <div className="grid gap-(--sp-3) md:grid-cols-3 mt-(--sp-4)">
          {sources.map(({ label, tone, href, title, hint }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer"
              className="nm-raised-sm nm-card-hover rounded-2xl p-(--sp-4) max-xl:px-(--sp-3) flex flex-col gap-1">
              <NeuBadge tone={tone} className="max-xl:px-(--sp-2)">{label}</NeuBadge>
              <span className="text-sm font-semibold flex items-center gap-1">
                {title} <ArrowSquareOut size={14} className="shrink-0" aria-hidden="true" />
              </span>
              <span className="text-xs text-[var(--nm-muted)]">{hint}</span>
            </a>
          ))}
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
