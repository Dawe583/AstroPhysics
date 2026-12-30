import {
  useEffect,
  useRef,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";
import {
  Observer,
  Spherical,
  VectorFromHorizon,
  Rotation_HOR_EQJ,
  RotateVector,
  EquatorFromVector,
} from "astronomy-engine";
import type { Camera } from "./sky";

const rad = Math.PI / 180;
export function SkyMotion({
  en,
  move,
}: {
  en: boolean;
  move: Dispatch<SetStateAction<Camera>>;
}) {
  const [active, set] = useState(false);
  const [failed, fail] = useState(false);
  const [site, locate] = useState<Observer>();
  const [reading, display] = useState<number[]>();
  const bearing = useRef<number | null>(null);
  async function enable() {
    if (active) {
      set(false);
      display(undefined);
      return;
    }
    fail(false);
    try {
      if (!window.DeviceOrientationEvent) throw Error();
      const sensor = DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<string>;
      };
      if (
        sensor.requestPermission &&
        (await sensor.requestPermission()) !== "granted"
      )
        throw Error();
      bearing.current = null;
      set(true);
    } catch {
      fail(true);
    }
  }
  useEffect(() => {
    if (!active) return;
    let last = -100;
    const timeout = setTimeout(() => {
      fail(true);
      set(false);
    }, 6000);
    function aim(e: DeviceOrientationEvent) {
      if (
        document.hidden ||
        e.alpha === null ||
        e.beta === null ||
        e.gamma === null ||
        performance.now() - last < 75
      )
        return;
      last = performance.now();
      const a = e.alpha * rad,
        b = e.beta * rad,
        g = e.gamma * rad;
      // Negative device Z is the rear camera axis in the W3C Z-X'-Y'' rotation.
      const east =
        -Math.cos(a) * Math.sin(g) - Math.sin(a) * Math.sin(b) * Math.cos(g);
      const north =
        -Math.sin(a) * Math.sin(g) + Math.cos(a) * Math.sin(b) * Math.cos(g);
      if (bearing.current === null && Math.hypot(east, north) < 0.45) return;
      clearTimeout(timeout);
      const heading = Math.atan2(east, north) / rad;
      bearing.current ??= heading;
      const az = (heading - bearing.current + 360) % 360;
      const alt = Math.asin(-Math.cos(b) * Math.cos(g)) / rad;
      const now = new Date();
      const vector = VectorFromHorizon(
        new Spherical(alt, az, 1),
        now,
        "normal",
      );
      const eq = EquatorFromVector(
        RotateVector(
          Rotation_HOR_EQJ(now, site ?? new Observer(50.08, 14.44, 0)),
          vector,
        ),
      );
      move((camera) => ({ ...camera, ra: eq.ra * 15, dec: eq.dec }));
      display([az, alt]);
    }
    window.addEventListener("deviceorientation", aim);
    return () => {
      clearTimeout(timeout);
      window.removeEventListener("deviceorientation", aim);
    };
  }, [active, site, move]);
  return (
    <div className="sky-motion">
      <div className="sky-options">
        <button aria-pressed={active} onClick={enable}>
          {active
            ? en
              ? "Stop motion"
              : "Vypnout pohyb"
            : en
              ? "Point with phone"
              : "Mířit telefonem"}
        </button>
        {active && (
          <button
            onClick={() => {
              bearing.current = null;
            }}
          >
            {en ? "Set north" : "Nastavit sever"}
          </button>
        )}
        {active && !site && (
          <button
            onClick={() => {
              if (!navigator.geolocation) {
                fail(true);
                return;
              }
              navigator.geolocation.getCurrentPosition(
                (p) => {
                  locate(
                    new Observer(p.coords.latitude, p.coords.longitude, 0),
                  );
                  fail(false);
                },
                () => fail(true),
                { timeout: 10000 },
              );
            }}
          >
            {en ? "Use location" : "Použít moji polohu"}
          </button>
        )}
      </div>
      <small>
        {en
          ? "Hold the phone upright, back facing true north, then enable motion. Approximate center only."
          : "Drž telefon svisle zády k zeměpisnému severu a zapni pohyb. Zaměření středu je orientační."}
      </small>
      {active && (
        <output>
          {site
            ? en
              ? "Your location"
              : "Tvoje poloha"
            : en
              ? "Default · Prague"
              : "Výchozí místo · Praha"}{" "}
          {reading &&
            " · Az " +
              reading[0].toFixed() +
              "° · Alt " +
              reading[1].toFixed() +
              "°"}
        </output>
      )}
      {failed && (
        <p role="status">
          {en
            ? "Sensor or location unavailable. You can drag the map."
            : "Senzor nebo poloha nejsou dostupné. Mapu můžeš posouvat prstem."}
        </p>
      )}
    </div>
  );
}
