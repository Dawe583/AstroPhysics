import { useState } from "react";
import { useI18n } from "@/lib/i18n/store";
import { commonMassComparison, referenceMass } from "@/lib/research/nicerData";

// A zoomed dot plot, not bars: the horizontal distance denotes a radius difference.
const lower = 11;
const upper = 14.5;
const location = (value: number) => ((value - lower) / (upper - lower)) * 100 + "%";

export default function RadiusComparison() {
  const cs = useI18n(s => s.language === "cs");
  const [cut, setCut] = useState(true);
  const number = (value: number, precision: number) => value.toFixed(precision).replace(".", cs ? "," : ".");
  const key = cut ? "clipped" : "median";
  const values = commonMassComparison.map(item => item[key]);
  const gap = Math.max(...values) - Math.min(...values);
  const label = cs ? "Mediány poloměru PSR J0437−4715" : "PSR J0437−4715 median radii";
  const description = commonMassComparison.map((row, i) => row.analysis + ": " + number(values[i], 4) + " km").join("; ");
  return (
    <figure className="radius-comparison" aria-label={label}>
      <div className="radius-bar">
        <figcaption>{label}</figcaption>
        <div role="group" aria-label={cs ? "Omezení poloměru" : "Radius selection"}>
          <button type="button" aria-pressed={!cut} onClick={() => setCut(false)}>{cs ? "Bez ořezu" : "No cut"}</button>
          <button type="button" aria-pressed={cut} onClick={() => setCut(true)}>{cs ? "Do 16 km" : "Up to 16 km"}</button>
        </div>
      </div>
      <div className="radius-chart" role="img" aria-label={label + ". " + description}>
        {commonMassComparison.map(({ analysis }, index) => (
          <div className="radius-row" key={analysis}>
            <div><span>{analysis}</span><b>{number(values[index], 4)} km</b></div>
            <div className="radius-ruler">
              {[11, 12, 13, 14].map(value => <span key={value} style={{ left: location(value) }} />)}
              <i style={{ left: location(values[index]) }} />
            </div>
          </div>
        ))}
        <div className="radius-axis">{[11, 12, 13, 14].map(value => <span key={value} style={{ left: location(value) }}>{value}</span>)}<b>km</b></div>
      </div>
      <div className="radius-gap" aria-live="polite">
        <span>{cs ? "Rozpětí mediánů" : "Span of medians"}</span>
        <strong>{number(gap, 2)} km</strong>
      </div>
      <p>{number(referenceMass, 3)} ± {number(.011, 3)} M☉ · {cs
        ? "Stejný pulsar, různé analýzy. Body nejsou nezávislá měření. Zdroj: oddíl 03."
        : "One pulsar, different analyses. Points are not independent measurements. Source: section 03."}</p>
    </figure>
  );
}
