import { useMemo, useState } from "react";
import { EtchedRange } from "@/components/ui/EtchedRange";
import { TelemetryKpi } from "@/components/atlas/TelemetryKpi";
import { InstrumentDrawer } from "@/components/atlas/InstrumentDrawer";
import { CatalogueTable } from "@/components/ui/CatalogueTable";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import { sampleRotationCurve, type HaloKind } from "@/lib/astro/darkMatter";
import { useI18n } from "@/lib/i18n/store";

const HALOS: HaloKind[] = ["nfw", "burkert", "einasto"];

export function RotationCurveLab() {
  const { t, language } = useI18n();
  const [diskMass, setDiskMass] = useState(5.5e10);
  const [diskScale, setDiskScale] = useState(2.6);
  const [bulgeMass, setBulgeMass] = useState(1.5e10);
  const [bulgeScale, setBulgeScale] = useState(0.7);
  const [rho, setRho] = useState(8e6);
  const [haloScale, setHaloScale] = useState(16);
  const [einastoN, setEinastoN] = useState(6);
  const [kind, setKind] = useState<HaloKind>("nfw");

  const samples = useMemo(
    () => sampleRotationCurve(
      { massSolar: diskMass, scaleKpc: diskScale },
      { massSolar: bulgeMass, scaleKpc: bulgeScale },
      { kind, rhoScale: rho, scaleKpc: haloScale, einastoN },
    ),
    [diskMass, diskScale, bulgeMass, bulgeScale, kind, rho, haloScale, einastoN],
  );

  const at = (r: number) => samples.reduce((best, row) => Math.abs(row.rKpc - r) < Math.abs(best.rKpc - r) ? row : best);
  const v8 = at(8);
  const v20 = at(20);
  const vmax = Math.max(...samples.map((row) => row.total), 1);
  const path = (key: "baryonic" | "halo" | "total") =>
    samples.map((row, i) => `${i === 0 ? "M" : "L"} ${20 + (row.rKpc / 30) * 340} ${170 - (row[key] / vmax) * 140}`).join(" ");

  return (
    <div className="science-lab-grid">
      <div>
        <svg className="science-plot" viewBox="0 0 380 200" role="img" aria-label={t("Rotační křivka")}>
          <path d={path("baryonic")} fill="none" stroke="var(--nm-orange)" strokeWidth="2" />
          <path d={path("halo")} fill="none" stroke="var(--nm-violet)" strokeWidth="2" />
          <path d={path("total")} fill="none" stroke="var(--trace)" strokeWidth="2.4" />
          <text x="20" y="192" fill="currentColor" fontSize="11">0</text>
          <text x="340" y="192" fill="currentColor" fontSize="11">30 kpc</text>
        </svg>
        <p className="science-legend">
          <span><i style={{ background: "var(--nm-orange)" }} />{t("Baryonická složka")}</span>
          <span><i style={{ background: "var(--nm-violet)" }} />{t("Halo")}</span>
          <span><i style={{ background: "var(--trace)" }} />{t("Celkem")}</span>
        </p>
        <div className="science-kpis">
          <TelemetryKpi label={t("Rychlost při 8 kpc")} value={v8.total} unit={t("km/s")} digits={1} icon={AtlasIcon.halo} />
          <TelemetryKpi label={t("Rychlost při 20 kpc")} value={v20.total} unit={t("km/s")} digits={1} icon={AtlasIcon.halo} />
        </div>
        <CatalogueTable label={t("Tabulka rotační křivky")}>
          <table>
            <thead>
              <tr>
                <th>{t("r [kpc]")}</th>
                <th>{t("v_bary [km/s]")}</th>
                <th>{t("v_halo [km/s]")}</th>
                <th>{t("v_tot [km/s]")}</th>
              </tr>
            </thead>
            <tbody>
              {samples.filter((_, i) => i % 5 === 0).map((row) => (
                <tr key={row.rKpc}>
                  <td className="tnum">{row.rKpc.toFixed(1)}</td>
                  <td className="tnum">{row.baryonic.toFixed(1)}</td>
                  <td className="tnum">{row.halo.toFixed(1)}</td>
                  <td className="tnum">{row.total.toFixed(1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CatalogueTable>
      </div>
      <div className="science-controls">
        <label>{t("Profil hala")}
          <select value={kind} onChange={(event) => setKind(event.target.value as HaloKind)}>
            {HALOS.map((halo) => <option key={halo} value={halo}>{t(halo === "nfw" ? "NFW" : halo === "burkert" ? "Burkert" : "Einasto")}</option>)}
          </select>
        </label>
        <label>{t("Hmotnost disku")} ({(diskMass / 1e10).toFixed(2)} × 10^10 {t("M☉")})
          <EtchedRange min={1e10} max={1.2e11} step={1e9} value={diskMass} onChange={(event) => setDiskMass(Number(event.target.value))} />
        </label>
        <label>{t("Škála disku")} ({diskScale.toFixed(2)} {t("kpc")})
          <EtchedRange min={1} max={6} step={0.1} value={diskScale} onChange={(event) => setDiskScale(Number(event.target.value))} />
        </label>
        <label>{t("Hmotnost výdutě")} ({(bulgeMass / 1e10).toFixed(2)} × 10^10 {t("M☉")})
          <EtchedRange min={2e9} max={4e10} step={5e8} value={bulgeMass} onChange={(event) => setBulgeMass(Number(event.target.value))} />
        </label>
        <label>{t("Škála výdutě")} ({bulgeScale.toFixed(2)} {t("kpc")})
          <EtchedRange min={0.2} max={2} step={0.05} value={bulgeScale} onChange={(event) => setBulgeScale(Number(event.target.value))} />
        </label>
        <label>{t("Hustota hala")} ({rho.toExponential(2)})
          <EtchedRange min={1e6} max={4e7} step={5e5} value={rho} onChange={(event) => setRho(Number(event.target.value))} />
        </label>
        <label>{t("Škála hala")} ({haloScale.toFixed(1)} {t("kpc")})
          <EtchedRange min={4} max={40} step={0.5} value={haloScale} onChange={(event) => setHaloScale(Number(event.target.value))} />
        </label>
        {kind === "einasto" && (
          <label>{t("Index Einasto")} ({einastoN.toFixed(1)})
            <EtchedRange min={3} max={10} step={0.1} value={einastoN} onChange={(event) => setEinastoN(Number(event.target.value))} />
          </label>
        )}
        <InstrumentDrawer title={t("Poznámky k modelu")} defaultOpen>
          <p className="science-note">{t("Ilustrační model Freemanova disku, Hernquistovy výdutě a zvoleného hala. Čísla nejsou měření Mléčné dráhy.")}</p>
          <p className="science-note">{language === "en" ? "Halo density is in M☉ / kpc³." : "Hustota hala je v M☉ / kpc³."}</p>
        </InstrumentDrawer>
      </div>
    </div>
  );
}
