import { useState } from "react";
// Schwarzschild null geodesic in the orbital plane, u = GM/(rc²).
// Launch from infinity with u'=1/b, velocity Verlet in polar angle.
function trace(b: number) {
  let u = 0,
    v = 1 / b;
  const h = 0.0025;
  const points: string[] = [];
  for (let i = 1; i <= 6400; i++) {
    v += (h * (3 * u * u - u)) / 2;
    u += h * v;
    v += (h * (3 * u * u - u)) / 2;
    if (u <= 0 || u >= 0.5) break;
    if (u > 1 / 28 && i % 3 === 0)
      points.push(-Math.cos(i * h) / u + "," + Math.sin(i * h) / u);
  }
  return points.join(" ");
}
export function PhotonOrbit({ en }: { en: boolean }) {
  const [b, set] = useState(5.3);
  const critical = 3 * Math.sqrt(3);
  return (
    <section className="photon-orbit">
      <h3>{en ? "Photon trajectory" : "Dráha fotonu"}</h3>
      <svg
        viewBox="-16 -12 32 24"
        role="img"
        aria-label={
          en
            ? "Schwarzschild light path"
            : "Trajektorie světla ve Schwarzschildově poli"
        }
      >
        <circle
          r="3"
          stroke="#ffd19e"
          strokeDasharray=".3 .35"
          strokeWidth=".08"
          fill="none"
        />
        <circle r="2" fill="black" stroke="#ee9166" strokeWidth=".12" />
        <polyline
          points={trace(b)}
          fill="none"
          stroke="#7cf7ff"
          strokeWidth=".13"
        />
      </svg>
      <label>
        b = {b.toFixed(3)} GM/c²
        <input
          type="range"
          min="3"
          max="10"
          step=".001"
          value={b}
          onChange={(e) => set(+e.target.value)}
        />
      </label>
      <output>
        {b < critical ? (en ? "Capture" : "Zachycení") : en ? "Escape" : "Únik"}
      </output>
      <small>
        {en
          ? "Nonrotating mass · dashed photon sphere"
          : "Nerotující těleso · čárkovaná fotonová sféra"}{" "}
        · bᶜ ≈ 5.196 GM/c²
      </small>
    </section>
  );
}
