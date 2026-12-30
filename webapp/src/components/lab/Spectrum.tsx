import { useEffect, useState } from "react";
export function Spectrum({ points, en }: { points: number[][]; en: boolean }) {
  type Bin = { f: number; a: number };
  const [result, set] = useState<{ bins: Bin[]; peak: Bin } | null>();
  const [busy, wait] = useState(false);
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (!busy) return;
    const worker = new Worker(
      new URL("./spectrum.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.onmessage = (e) => {
      set(e.data);
      wait(false);
    };
    worker.onerror = () => {
      fail(true);
      wait(false);
    };
    worker.postMessage(points);
    return () => worker.terminate();
  }, [busy, points]);
  return (
    <div className="reference-tools">
      <button
        onClick={() => {
          fail(false);
          wait(!busy);
        }}
      >
        {busy
          ? en
            ? "Cancel"
            : "Zrušit"
          : en
            ? "Fourier spectrum"
            : "Fourierovo spektrum"}
      </button>
      {failed && (
        <p role="alert">{en ? "Calculation failed" : "Výpočet selhal"}</p>
      )}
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
