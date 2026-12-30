import { useState } from "react";
function spectrum(data: number[][]) {
  const n = data.length;
  const step = (data[n - 1][0] - data[0][0]) / (n - 1);
  if (
    step <= 0 ||
    data.some(([x], i) => Math.abs(x - data[0][0] - i * step) > step * 0.001)
  )
    return null;
  const mean = data.reduce((s, p) => s + p[1], 0) / n;
  const values = data.map((p) => p[1] - mean);
  const bins = Array.from({ length: Math.floor(n / 2) }, (_, i) => {
    const k = i + 1,
      angle = (2 * Math.PI * k) / n;
    let re = 0,
      im = 0;
    for (let j = 0; j < n; j++) {
      re += values[j] * Math.cos(angle * j);
      im -= values[j] * Math.sin(angle * j);
    }
    return {
      f: k / (step * n),
      a: (Math.hypot(re, im) * (2 * k === n ? 1 : 2)) / n,
    };
  });
  const peak = bins.reduce((a, b) => (a.a > b.a ? a : b));
  return peak.a > 0 ? { bins, peak } : null;
}
export function Spectrum({ points, en }: { points: number[][]; en: boolean }) {
  const [result, set] = useState<ReturnType<typeof spectrum>>();
  return (
    <div className="reference-tools">
      <button onClick={() => set(spectrum(points))}>
        {en ? "Fourier spectrum" : "Fourierovo spektrum"}
      </button>
      {result === null ? (
        <p>
          {en
            ? "Use increasing, evenly spaced x and varying y."
            : "Použij rostoucí rovnoměrné x a proměnlivé y."}
        </p>
      ) : (
        result && (
          <>
            <svg viewBox="0 0 320 96" width="100%" role="img" aria-label="DFT">
              <path
                stroke="var(--nm-accent)"
                d={result.bins
                  .map(
                    ({ a }, i) =>
                      "M" +
                      (3 + (314 * (i + 1)) / result.bins.length) +
                      " 94v-" +
                      (90 * a) / result.peak.a,
                  )
                  .join(" ")}
              />
            </svg>
            <output>
              {en ? "Peak frequency" : "Vrchol spektra"}{" "}
              {result.peak.f.toPrecision(5)} / x · T ≈{" "}
              {(1 / result.peak.f).toPrecision(5)} · A ≈{" "}
              {result.peak.a.toPrecision(4)}
            </output>
            <small>
              {en
                ? "One-sided amplitudes after mean removal. Rectangular window."
                : "Jednostranné amplitudy po odečtení průměru. Obdélníkové okno."}
            </small>
          </>
        )
      )}
    </div>
  );
}
