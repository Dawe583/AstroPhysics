import { memo } from "react";
import { useMemo, useState } from "react";
import { NeuCard, NeuInput } from "@/components/ui";
import { searchLines, redshifted, redshiftFromObserved, SPECTRAL_LINES } from "@/lib/surge";
import { useI18n } from "@/lib/i18n";
import { localeTagFor } from "@/lib/utils";

const ELEMENTS = ["vše", ...Array.from(new Set(SPECTRAL_LINES.map((l) => l.element)))];

function SpectralLinesPanelInner() {
  const { t, language } = useI18n();
  const [q, setQ] = useState("");
  const [el, setEl] = useState("vše");
  const [z, setZ] = useState("0.05");
  const [obs, setObs] = useState("689.1");
  const zNum = Number(z.replace(",", "."));
  const obsNum = Number(obs.replace(",", "."));
  const zValid = z.trim() !== "" && Number.isFinite(zNum);
  const obsValid = obs.trim() !== "" && Number.isFinite(obsNum);
  const rows = useMemo(() => searchLines(q, el), [q, el]);
  // Locale decimal separator for the H-alpha lab wavelength in the sentence below
  // (CS "656,28", EN "656.28"); the numeric value itself is unchanged.
  const hAlphaLabNm = new Intl.NumberFormat(localeTagFor(language), {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(656.28);
  return (
    <NeuCard className="p-6">
      <p className="mono text-[11px] font-bold tracking-[0.2em] text-[var(--nm-accent)]">{t("SPEKTRALNÍ ČÁRY")}</p>
      <h2 className="mt-1 text-xl font-extrabold">{t("Databáze čar + redshift")}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <NeuInput label={t("Hledat (název, prvek, poznámka)")} value={q} onChange={(v) => setQ(v)} placeholder={t("H-alfa, OIII, Balmer…")} />
        <label className="text-sm">{t("Prvek")}<select className="nm-inset mt-1 min-h-[44px] w-full rounded-xl px-3 py-2 text-[16px]" value={el} onChange={(e) => setEl(e.currentTarget.value)}>{ELEMENTS.map((e) => <option key={e} value={e}>{e === "vše" ? t("Vše") : e}</option>)}</select></label>
        <NeuInput label={t("Redshift z (posun celé DB)")} value={z} onChange={(v) => setZ(v)} />
      </div>
      <div className="ap-table-scroll ap-table-cards mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={t("Databáze čar + redshift")}>
        <table className="w-full text-sm">
          <thead><tr className="text-left text-xs text-[var(--nm-muted)]"><th>{t("Čára")}</th><th>{t("Prvek")}</th><th>{t("Lab (nm)")}</th><th>{t("Pozor. při z={z} (nm)", { z: zValid ? String(zNum) : t("neplatné") })}</th><th>{t("Poznámka")}</th></tr></thead>
          <tbody>{rows.map((l) => <tr key={l.id} className="border-t border-black/5"><td data-label={t("Čára")} className="py-1.5 font-bold">{l.label}</td><td data-label={t("Prvek")}>{l.element}</td><td data-label={t("Lab (nm)")} className="mono">{l.lambdaNm >= 10000 ? l.lambdaNm.toExponential(2) : l.lambdaNm.toFixed(3)}</td><td data-label={t("Pozorováno (nm)")} className="mono">{!zValid ? "—" : l.lambdaNm >= 10000 ? redshifted(l.lambdaNm, zNum).toExponential(3) : redshifted(l.lambdaNm, zNum).toFixed(2)}</td><td data-label={t("Poznámka")} className="text-xs text-[var(--nm-muted)]">{l.note}</td></tr>)}</tbody>
        </table>
        {rows.length === 0 && <p className="py-4 text-sm text-[var(--nm-muted)]">{t("Nic nenalezeno — zkus jiný dotaz.")}</p>}
      </div>
      <div className="nm-inset mt-4 rounded-2xl p-4 text-sm">
        <b>{t("Redshift z pozorované délky:")}</b> {t("H-alfa lab 656.28\u00A0nm, pozorováno").replace("656.28", hAlphaLabNm)}{" "}
        <input className="nm-inset mono min-h-[44px] w-24 rounded-lg px-2 py-1 text-[16px]" value={obs} onChange={(e) => setObs(e.currentTarget.value)} aria-label={t("Pozorovaná vlnová délka H-alfa v nm")} /> nm →{" "}
        <b>z = {obsValid ? redshiftFromObserved(656.28, obsNum).toFixed(4) : t("neplatné")}</b>
      </div>
      <p className="mt-3 text-xs text-[var(--nm-muted)]">{t("Statická vestavěná tabulka laboratorních vlnových délek (offline, bez síťové databáze).")}</p>
    </NeuCard>
  );

}

export const SpectralLinesPanel = memo(SpectralLinesPanelInner);
