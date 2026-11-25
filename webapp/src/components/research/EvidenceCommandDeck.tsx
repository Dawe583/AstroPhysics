import { Link } from "react-router-dom";
import { ArrowRight, Database, Planet, Waveform } from "@/lib/icons";

const SYSTEMS = [
  {
    name: "TRAPPIST-1",
    mission: "TESS Sector 70 · TIC 278892590",
    metric: "81 351",
    metricLabel: "použitelných cadencí",
    signal: "+154,2 min fázový offset · 0,961 ± 0,099 % hloubka",
    verdict: "Tranzit je po datové fázové korekci detekovatelný; zatím to není důkaz chyby epochy ani periody.",
    href: "/studio/systems",
  },
  {
    name: "L 98-59",
    mission: "TESS Sector 2 · TIC 307210830",
    metric: "17 578",
    metricLabel: "finite + unmasked bodů",
    signal: "S/N ≈ 1305 · identita TIC ověřena přesně",
    verdict: "Produkt je ověřený a připravený jako druhý fold-validity cíl.",
    href: "/studio/systems",
  },
] as const;

export function EvidenceCommandDeck() {
  return (
    <section className="evidence-deck" aria-labelledby="evidence-deck-title">
      <div className="evidence-deck__cosmos" aria-hidden="true">
        <span className="evidence-deck__grid" />
        <span className="evidence-deck__scan" />
        <span className="evidence-deck__halo evidence-deck__halo--a" />
        <span className="evidence-deck__halo evidence-deck__halo--b" />
        <span className="evidence-deck__orbit evidence-deck__orbit--outer" />
        <span className="evidence-deck__orbit evidence-deck__orbit--middle" />
        <span className="evidence-deck__orbit evidence-deck__orbit--inner" />
        <span className="evidence-deck__planet evidence-deck__planet--a" />
        <span className="evidence-deck__planet evidence-deck__planet--b" />
        <span className="evidence-deck__planet evidence-deck__planet--c" />
      </div>

      <div className="evidence-deck__content">
        <div className="evidence-deck__eyebrow mono">
          <Database size={15} weight="bold" aria-hidden="true" />
          verified evidence · real tess products
        </div>
        <div className="evidence-deck__headline-row">
          <div>
            <h2 id="evidence-deck-title" className="display evidence-deck__title">
              Mission Control pro reálné exoplanety
            </h2>
            <p className="evidence-deck__sub">
              Ne dekorace. Každé číslo vychází z lokálně ověřeného FITS produktu, provenance nebo fold diagnostiky.
            </p>
          </div>
          <Link to="/studio/systems" className="nm-btn nm-btn-primary evidence-deck__cta">
            Otevřít systémy
            <ArrowRight size={17} weight="bold" aria-hidden="true" />
          </Link>
        </div>

        <div className="evidence-deck__systems">
          {SYSTEMS.map((system) => (
            <article key={system.name} className="evidence-system">
              <div className="evidence-system__topline">
                <span className="evidence-system__icon"><Planet size={18} weight="bold" aria-hidden="true" /></span>
                <div>
                  <h3>{system.name}</h3>
                  <p className="mono">{system.mission}</p>
                </div>
              </div>
              <div className="evidence-system__metric-row">
                <strong className="tnum">{system.metric}</strong>
                <span>{system.metricLabel}</span>
              </div>
              <p className="evidence-system__signal"><Waveform size={15} aria-hidden="true" /> {system.signal}</p>
              <p className="evidence-system__verdict">{system.verdict}</p>
              <Link to={system.href} className="evidence-system__link">
                evidence a panel <ArrowRight size={14} weight="bold" aria-hidden="true" />
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
