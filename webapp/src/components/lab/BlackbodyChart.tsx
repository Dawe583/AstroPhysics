import { useMemo, useState } from "react";
import { blackbodyBandFraction, sampleBlackbody, stefanBoltzmann, wienPeak } from "@/lib/astro/spectra";
import { MathFormula } from "@/components/ui/MathFormula";
import { useI18n } from "@/lib/i18n/store";
import { LabPlot } from "./LabPlot";
import { spectrum } from "./labAxes";

export default function BlackbodyChart() {
  const { t, language } = useI18n();
  const en = language === "en";
  const [temp, setTemp] = useState(5772);
  const [pinned, setPinned] = useState<number | null>(null);
  const data = useMemo(() => sampleBlackbody(temp), [temp]);
  const plot = useMemo(() => spectrum(data), [data]);
  const peakNm = wienPeak(temp) * 1e9;
  const flux = stefanBoltzmann(temp);
  const bandFraction = useMemo(() => blackbodyBandFraction(temp), [temp]);
  const nearest = data.reduce((best, p, i) =>
    Math.abs(p.wavelengthNm - peakNm) < Math.abs(data[best].wavelengthNm - peakNm) ? i : best, 0);
  const inRange = peakNm >= 50 && peakNm <= 5000;
  const name = t("Graf Planckovy křivky pro teplotu {temp}\u00A0K, Wienovo maximum {peak}\u00A0nm{out}, zářivý tok {flux}\u00A0W/m²", {
    temp: String(temp), peak: String(Math.round(peakNm)),
    out: inRange ? "" : t(", Wienovo maximum je mimo zobrazený rozsah 50–5000\u00A0nm"),
    flux: flux.toExponential(2),
  });
  const seriesName = en ? "Planck curve" : "Planckova křivka";
  const decimal = (n: string) => n.replace(".", en ? "." : ",");

  return (
    <>
      <label className="lab-temperature">
        <span>{t("Teplota [K]")}<b>{temp} K</b></span>
        <input type="range" min={500} max={40000} step={1} value={temp}
          aria-label={t("Teplota [K]")} aria-valuetext={t("{temp} kelvinů", { temp: String(temp) })}
          onChange={event => setTemp(event.currentTarget.valueAsNumber)} />
        <span><span>500 K</span><span>40 000 K</span></span>
      </label>
      <LabPlot kind="radiance" plot={plot} index={pinned ?? nearest} onSelect={setPinned}
        name={name} table={seriesName + " · " + temp + " K"} peak={inRange ? nearest : undefined}
        description={en
          ? "Both axes are logarithmic. Tap a wavelength or use the slider to inspect a model sample, shown to six significant figures."
          : "Obě osy jsou logaritmické. Klepnutím na vlnovou délku nebo posuvníkem vybereš vzorek modelu. Hodnoty jsou zaokrouhlené na šest platných číslic."}
        values={i => [String(Number(data[i].wavelengthNm.toPrecision(6))), data[i].radiance.toExponential(5)]} />
      <div className="lab-thermal-notes">
        <div>
          <h4><MathFormula tex="\lambda_{\max} = b/T" label={t("Wienův posun")} />
            <strong>{decimal(peakNm.toFixed(2))} nm</strong></h4>
          <p className="lab-curve-note">{inRange
            ? (en ? "The diamond marks the sample nearest the calculated Wien peak, not the exact maximum."
              : "Kosočtverec označuje vzorek nejblíže vypočtenému Wienovu maximu, ne přesnou polohu maxima.")
            : (en ? "The Wien peak lies beyond 5000 nm. No peak marker is drawn."
              : "Wienovo maximum leží za hranicí 5000 nm. Značka maxima proto v grafu není.")}</p>
          {inRange && <button type="button" className="atlas-action mt-2" aria-pressed={pinned === null}
            onClick={() => setPinned(pinned == null ? nearest : null)}>
            {en ? "Follow peak" : "Sledovat maximum"}
          </button>}
        </div>
        <div>
          <h4><MathFormula tex="F=\sigma T^4" label={t("Stefanův–Boltzmannův zákon")} />
            <strong>{decimal(flux.toExponential(3))} W/m²</strong></h4>
          <p className="lab-curve-note">{en
            ? "Surface flux integrates over all wavelengths. The graph shows spectral radiance "
            : "Celkový tok z povrchu zahrnuje všechny vlnové délky. Graf zobrazuje spektrální zář "}
            <MathFormula tex="B_\lambda(T)" label={t("Planckova funkce")} />
            {en ? " over 50–5000 nm only." : " pouze v rozsahu 50–5000 nm."}</p>
          <p className="lab-curve-note">{en ? "Fraction of total emitted energy between 50 and 5000 nm: " : "Podíl celkové vyzářené energie mezi 50 a 5000 nm: "}<strong>{decimal((100 * bandFraction).toFixed(2))} %</strong>.</p>
        </div>
      </div>
    </>
  );
}
