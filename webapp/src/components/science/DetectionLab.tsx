import { useMemo, useState } from "react";
import { EtchedRange } from "@/components/ui/EtchedRange";
import { TelemetryKpi } from "@/components/atlas/TelemetryKpi";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import { nearestPublishedLimit, PUBLISHED_SI_LIMITS } from "@/lib/astro/darkMatter";
import { useI18n } from "@/lib/i18n/store";

export function DetectionLab() {
  const { t } = useI18n();
  const [mass, setMass] = useState(40);
  const [logSigma, setLogSigma] = useState(-47);
  const sigma = 10 ** logSigma;
  const nearest = useMemo(() => nearestPublishedLimit(mass), [mass]);
  const above = sigma > nearest.sigmaCm2;

  const x = (m: number) => 30 + ((Math.log10(m) - 0.3) / 2.2) * 320;
  const y = (s: number) => 170 - ((Math.log10(s) + 48) / 6) * 140;

  return (
    <div className="science-lab-grid">
      <div>
        <svg className="science-plot" viewBox="0 0 380 200" role="img" aria-label={t("Přímá detekce")}>
          {PUBLISHED_SI_LIMITS.map((row) => {
            const dy = row.id === "xenonnt-wimp-limit" ? -10 : row.id === "pandax-40" ? 16 : -8;
            const dx = row.id === "pandax-40" ? -52 : 8;
            return (
              <g key={row.id}>
                <circle cx={x(row.massGeV)} cy={y(row.sigmaCm2)} r="5" fill="var(--nm-accent)" />
                <text x={x(row.massGeV) + dx} y={y(row.sigmaCm2) + dy} fontSize="10" fill="currentColor">{row.experiment}</text>
              </g>
            );
          })}
          <circle cx={x(mass)} cy={y(sigma)} r="6" fill="none" stroke="var(--trace)" strokeWidth="2" />
        </svg>
        <p className="science-note">{t("Zobrazené body jsou publikovaná minima z recent-results, ne nová analýza a ne detekce.")}</p>
      </div>
      <div className="science-controls">
        <TelemetryKpi label={t("Hmotnost WIMP")} value={mass} unit={t("GeV")} digits={1} icon={AtlasIcon.interferometer} />
        <TelemetryKpi label={t("Průřez SI")} value={logSigma} digits={2} icon={AtlasIcon.interferometer} caption={"10^" + logSigma.toFixed(2) + " cm²"} />
        <label>{t("Hmotnost WIMP")} ({mass.toFixed(1)} {t("GeV")})
          <EtchedRange min={3} max={200} step={1} value={mass} onChange={(event) => setMass(Number(event.target.value))} />
        </label>
        <label>{t("Průřez SI")} (10^{logSigma.toFixed(2)} {t("cm²")})
          <EtchedRange min={-49} max={-42} step={0.05} value={logSigma} onChange={(event) => setLogSigma(Number(event.target.value))} />
        </label>
        <p className="science-note">
          {t("Nejbližší publikovaný limit")}: {nearest.experiment} · {nearest.sigmaCm2.toExponential(1)} cm² @ {nearest.massGeV} GeV · {nearest.source}
        </p>
        <p className="science-note">{above ? t("Zkušební bod leží nad publikovaným minimem 90% CL.") : t("Zkušební bod leží pod publikovaným minimem 90% CL.")}</p>
      </div>
    </div>
  );
}
