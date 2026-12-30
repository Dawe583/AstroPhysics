import { Spectrum } from "./Spectrum";
import { useState } from "react";
function fit(text: string) {
  const rows = text.trim().split(/\r?\n/);
  const points = rows.map((line) =>
    line.split(/[;,\t]/).map((s) => (s.trim() ? Number(s) : NaN)),
  );
  if (points[0]?.every(Number.isNaN)) points.shift();
  if (
    points.length < 3 ||
    points.length > 5000 ||
    points.some((p) => p.length !== 2 || !p.every(Number.isFinite))
  )
    return null;
  const n = points.length;
  const mean = (i: number) => points.reduce((s, p) => s + p[i], 0) / n;
  const x = mean(0),
    y = mean(1);
  const xx = points.reduce((s, [u]) => s + (u - x) ** 2, 0);
  const m = points.reduce((s, [u, v]) => s + (u - x) * (v - y), 0) / xx;
  const b = y - m * x;
  const se = Math.sqrt(
    points.reduce((s, [u, v]) => s + (v - m * u - b) ** 2, 0) / (n - 2) / xx,
  );
  if (![m, b, se].every(Number.isFinite)) return null;
  const xs = points.map((p) => p[0]),
    ys = points.map((p) => p[1]);
  const left = Math.min(...xs),
    right = Math.max(...xs);
  ys.push(m * left + b, m * right + b);
  const bottom = Math.min(...ys),
    top = Math.max(...ys);
  const X = (u: number) => 10 + (300 * (u - left)) / (right - left);
  const Y = (v: number) =>
    top === bottom ? 80 : 150 - (140 * (v - bottom)) / (top - bottom);
  return { m, b, se, points, X, Y, left, right };
}
export function Trend({ en, initial }: { en: boolean; initial?: string }) {
  const [data, set] = useState(
    initial ?? "x,y\n1,2.1\n2,3.8\n3,6.2\n4,8.1\n5,9.8",
  );
  const f = fit(data);
  return (
    <section className="nm-raised p-5 md:col-span-2">
      <h3>{en ? "Linear regression" : "Lineární regrese"} · y = mx + b</h3>
      <p>
        {en
          ? "3–5000 pairs, decimal point. Equal weights, independent errors in y."
          : "3–5000 dvojic, desetinná tečka. Stejné váhy, nezávislé chyby v y."}
      </p>
      <input
        type="file"
        accept=".csv,.tsv"
        aria-label="CSV"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          if (file)
            set(file.size > 500000 ? "" : await file.text().catch(() => ""));
        }}
      />
      <textarea
        className="nm-input w-full p-3"
        rows={5}
        aria-label="x,y"
        value={data}
        onChange={(e) => set(e.target.value)}
      />
      {f ? (
        <>
          <svg
            viewBox="0 0 320 160"
            style={{ width: "100%", maxHeight: 290 }}
            role="img"
            aria-label={en ? "Data and fitted line" : "Data a regresní přímka"}
          >
            <path d="M10 10V150H310" stroke="var(--hairline)" fill="none" />
            <line
              x1="10"
              x2="310"
              y1={f.Y(f.m * f.left + f.b)}
              y2={f.Y(f.m * f.right + f.b)}
              stroke="var(--nm-accent)"
            />
            {f.points.map(([u, v], i) => (
              <circle
                key={i}
                cx={f.X(u)}
                cy={f.Y(v)}
                r="2"
                fill="var(--nm-text)"
              >
                <title>
                  {u}, {v}
                </title>
              </circle>
            ))}
          </svg>
          <output>
            m = {f.m.toPrecision(5)} ± {f.se.toPrecision(3)} (1 SE) · b ={" "}
            {f.b.toPrecision(5)} · n = {f.points.length}
          </output>
          <Spectrum key={data} points={f.points} en={en} />
        </>
      ) : (
        <p role="alert">
          {en
            ? "Check both columns and vary x."
            : "Zkontroluj oba sloupce a různé hodnoty x."}
        </p>
      )}
    </section>
  );
}
