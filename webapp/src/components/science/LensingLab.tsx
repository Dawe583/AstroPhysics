import { useMemo, useState } from "react";
import { EtchedRange } from "@/components/ui/EtchedRange";
import { TelemetryKpi } from "@/components/atlas/TelemetryKpi";
import { AtlasIcon } from "@/components/layout/AtlasIcon";
import { einsteinRadiusArcsec } from "@/lib/astro/darkMatter";
import { useI18n } from "@/lib/i18n/store";

export function LensingLab() {
  const { t } = useI18n();
  const [mass, setMass] = useState(1e12);
  const [dl, setDl] = useState(800);
  const [ds, setDs] = useState(1600);
  const theta = useMemo(() => {
    try { return einsteinRadiusArcsec(mass, dl, ds); } catch { return 0; }
  }, [mass, dl, ds]);
  const ring = Math.min(78, 18 + theta * 22);

  return (
    <div className="science-lab-grid">
      <div className="science-stage">
        <svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label={t("Einsteinův poloměr")}>
          <circle cx="110" cy="110" r={ring} fill="none" stroke="var(--nm-accent)" strokeWidth="3" />
          <circle cx="110" cy="110" r="7" fill="var(--nm-text)" />
          <circle cx="148" cy="86" r="4" fill="var(--trace)" />
        </svg>
      </div>
      <div className="science-controls">
        <TelemetryKpi label={t("Einsteinův poloměr")} value={theta} unit="″" digits={3} icon={AtlasIcon.einsteinRing} />
        <label>{t("Hmotnost čočky")} ({mass.toExponential(2)} {t("M☉")})
          <EtchedRange min={1e10} max={1e13} step={1e10} value={mass} onChange={(event) => setMass(Number(event.target.value))} />
        </label>
        <label>{t("Vzdálenost čočky")} ({dl} {t("Mpc")})
          <EtchedRange min={50} max={2000} step={10} value={dl} onChange={(event) => setDl(Number(event.target.value))} />
        </label>
        <label>{t("Vzdálenost zdroje")} ({ds} {t("Mpc")})
          <EtchedRange min={dl + 20} max={4000} step={10} value={Math.max(ds, dl + 20)} onChange={(event) => setDs(Number(event.target.value))} />
        </label>
        <p className="science-note">{t("Bodová čočka, θ_E = √(4GM/c² · D_ls / (D_l D_s)). Prstenec je geometrický model.")}</p>
      </div>
    </div>
  );
}
