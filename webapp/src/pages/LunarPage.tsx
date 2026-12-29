import MoonPlanner from "@/components/space/MoonPlanner";
import { useEffect, useMemo, useRef, useState } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { useSearchParams } from "react-router-dom";
import { ArrowUpRight, CircleHelp, Eclipse, Orbit } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import {
  day,
  earliest,
  latest,
  lunation,
  readTime,
  skyAt,
  totalEclipse,
  validTime,
} from "@/lib/astro/lunar";
import LunarStage from "@/components/space/LunarStage";
import { LunarClock } from "@/components/space/LunarClock";
import { formatUTC, places, type Interval } from "@/components/space/lunarData";
import {
  type Target,
  type CameraState,
  initialCamera,
  cameraFromURL,
  cameraToURL,
} from "@/components/space/lunarView";
import "@/styles/lunar.css";

function periodAt(ms: number, eclipse = false): Interval {
  if (eclipse) {
    const events = totalEclipse(ms - day);
    if (events[0] <= ms && events[6] >= ms) return { events, eclipse };
  }
  return { events: lunation(ms), eclipse: false };
}
export default function LunarPage() {
  const { language } = useI18n(),
    en = language === "en";
  const [query] = useSearchParams();
  const initial = readTime(query.get("at"));
  const [ms, setTime] = useState(() => initial ?? Date.now());
  const [period, choose] = useState(() => periodAt(ms, query.has("eclipse")));
  const [target, setTarget] = useState<Target>(() =>
    query.get("view") === "earth"
      ? "earth"
      : query.get("view") === "orbit"
        ? "orbit"
        : "moon",
  );
  const camera = useRef<CameraState>(null);
  const [resume, save] = useState(() =>
    cameraFromURL(query, target === "orbit" ? 0 : places[target].length),
  );
  const [live, setLive] = useState(initial === null);
  const [playRequested, run] = useState(false);
  const [rate, speed] = useState(1);
  const [immersive, expand] = useState(false);
  const [copied, announce] = useState("");
  const copyTimer = useRef<number>(0);
  const container = useRef<HTMLElement>(null);
  const { events, eclipse } = period;
  const start = Math.max(events[0], earliest),
    end = Math.min(events.at(-1)!, latest);
  const playing = playRequested && ms < end;
  const sky = useMemo(() => skyAt(ms), [ms]);
  const upcoming = useMemo(
    () => totalEclipse(eclipse ? end + day : start),
    [eclipse, start, end],
  );
  const passed = ms >= upcoming[3];
  const next = useMemo(
    () => (passed ? totalEclipse(upcoming[6] + day) : upcoming),
    [passed, upcoming],
  );
  const contact = eclipse ? events.findLastIndex((t) => ms >= t) : -1;
  useEffect(() => {
    if (!live) return;
    const clock = window.setInterval(() => {
      const now = Date.now();
      if (now >= end || now < start) choose(periodAt(now));
      setTime(now);
    }, 15000);
    return () => clearInterval(clock);
  }, [live, start, end]);
  useEffect(() => {
    if (!playing) return;
    let last = performance.now(),
      raf = 0;
    const animate = (t: number) => {
      const dt = Math.max(0, Math.min(100, t - last));
      if (dt >= 32 && !document.hidden) {
        last = t;
        setTime((v) => Math.min(end, v + dt * rate * (eclipse ? 600 : 86400)));
      }
      if (document.hidden) last = t;
      raf = requestAnimationFrame(animate);
    };
    raf = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(raf);
  }, [playing, rate, eclipse, end]);

  useEffect(() => () => clearTimeout(copyTimer.current), []);
  function jump(t: number, interval?: Interval, now = false) {
    if (!validTime(t)) return;
    run(false);
    setLive(now);
    const nextPeriod = interval ?? (t < start || t > end ? periodAt(t) : null);
    if (nextPeriod) {
      if (eclipse || nextPeriod.eclipse) save(initialCamera);
      choose(nextPeriod);
    }
    setTime(t);
  }
  function move(direction: number) {
    const t = direction < 0 ? start - 60000 : end + 60000;
    const bounds = periodAt(t);
    jump(
      Math.min(
        latest,
        Math.max(earliest, bounds.events[direction < 0 ? 3 : 0]),
      ),
      bounds,
    );
  }
  function play() {
    if (!playing && (ms >= end || (eclipse && Math.abs(ms - events[3]) < 1000)))
      setTime(start);
    setLive(false);
    run(!playing);
  }
  function visit(times: number[]) {
    jump(times[3], { events: times, eclipse: true });
    setTarget("moon");
    window.scrollTo({ top: 0 });
  }
  function toggleTheater(open: boolean) {
    if (camera.current) save(camera.current);
    expand(open);
  }
  async function share() {
    const link = new URL("/moon", location.origin);
    link.searchParams.set("at", new Date(ms).toISOString());
    link.searchParams.set("view", target);
    if (eclipse) link.searchParams.set("eclipse", "1");
    if (camera.current) cameraToURL(link.searchParams, camera.current);
    try {
      await navigator.clipboard.writeText(link.href);
      announce(en ? "Link copied" : "Odkaz zkopírován");
      clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => announce(""), 2400);
    } catch {
      window.prompt(en ? "Observation link" : "Odkaz na pozorování", link.href);
    }
  }
  const main = (
    <div className="lunar-console">
      <LunarStage
        camera={camera}
        initial={resume}
        key={eclipse ? String(events[3]) : "cycle"}
        ms={ms}
        sky={sky}
        en={en}
        target={target}
        switchTarget={setTarget}
        shared={!!copied}
        share={share}
        contact={contact}
        immersive={immersive}
        expand={() => toggleTheater(!immersive)}
      />
      <LunarClock
        {...{ ms, en, period, playing, live, rate, play, speed, move }}
        seek={(t) => jump(t)}
        now={() => {
          const t = Date.now();
          jump(t, periodAt(t), true);
        }}
      />
      <span role="status" className="lunar-alert">
        {copied}
      </span>
    </div>
  );
  const facts = [
    [
      en ? "Light travel time" : "Doba letu světla",
      sky.distance / 299792.458,
      "s",
    ],
    [en ? "Apparent diameter" : "Úhlový průměr", sky.diameter * 60, "′"],
    [en ? "Libration in longitude" : "Librace v délce", sky.elon, "°"],
    [en ? "Libration in latitude" : "Librace v šířce", sky.elat, "°"],
  ] as const;
  return (
    <article className="lunar" ref={container}>
      {!immersive && main}
      <Dialog.Root open={immersive} onOpenChange={toggleTheater}>
        <Dialog.Portal>
          <Dialog.Content
            className="lunar lunar-immersive"
            aria-describedby={undefined}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              container.current
                ?.querySelector<HTMLButtonElement>(
                  ".lunar-actions button:last-child",
                )
                ?.focus({ preventScroll: true });
            }}
          >
            <Dialog.Title className="sr-only">
              {en ? "Earth & Moon" : "Země a Měsíc"}
            </Dialog.Title>
            {immersive && main}
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <div className="lunar-events">
        {eclipse ? (
          <button onClick={() => jump(ms, periodAt(ms))}>
            <Orbit />
            <span>
              {en ? "Lunar phases" : "Fáze Měsíce"}
              <small>
                {en ? "Return to the full cycle" : "Zpět na celý cyklus"}
              </small>
            </span>
            <ArrowUpRight />
          </button>
        ) : (
          <button
            onClick={() => visit(totalEclipse(Date.UTC(2025, 2, 1)))}
            className="lunar-red"
          >
            <img alt="" src="/moon/eclipse.webp" width="68" height="68" />
            <span>
              {en ? "Total lunar eclipse" : "Úplné zatmění Měsíce"}
              <small>
                {en ? "Replay" : "Přehrát průběh"} ·{" "}
                {formatUTC(Date.UTC(2025, 2, 14), en, false)}
              </small>
            </span>
            <ArrowUpRight />
          </button>
        )}
        {validTime(next[3]) && (
          <button onClick={() => visit(next)}>
            <Eclipse />
            <span>
              {en ? "Next total eclipse" : "Příští úplné zatmění"}
              <small>{formatUTC(next[3], en)} UTC</small>
            </span>
            <ArrowUpRight />
          </button>
        )}
      </div>
      <MoonPlanner en={en} ms={ms} sky={sky} jump={(t) => jump(t)} />
      <dl className="lunar-facts">
        {facts.map(([name, value, unit]) => (
          <div key={name}>
            <dt>{name}</dt>
            <dd>
              {value.toLocaleString(en ? "en-US" : "cs-CZ", {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}{" "}
              {unit}
            </dd>
          </div>
        ))}
      </dl>
      <details className="lunar-info">
        <summary>
          <CircleHelp />
          {en
            ? "Camera, measurements and sources"
            : "Ovládání, měření a zdroje"}
        </summary>
        <p>
          {en
            ? "Drag or use arrow keys to orbit. Pinch or press + and − to zoom. Home resets the camera. Sites mark landing sites, craters and Earth observatories."
            : "Tažením nebo šipkami otáčíš kamerou. Dvěma prsty nebo klávesami + a − měníš přiblížení. Home vrací kameru do výchozí polohy. Místa označují přistání misí, krátery a pozemské observatoře."}
        </p>
        <p>
          {en
            ? "Percentages refer to the view from the center of the other body, even in free camera mode. During eclipse playback the Moon readout shows the share of the disk in Earth’s umbra. Libration is the slight change in orientation that lets us see past the lunar limb. The orbit traces 27.32 days around the selected date. Yellow arrows indicate sunlight."
            : "Procenta vycházejí z pohledu ze středu druhého tělesa i při volném pohledu. Při přehrávání zatmění se u Měsíce zobrazuje podíl kotouče v plném stínu Země. Librace je mírné kývání, díky němuž vidíme i kousek za okraj přivrácené strany. Dráha zachycuje 27,32 dne kolem zvoleného data. Žluté šipky ukazují směr slunečního záření."}
        </p>
        <p>
          {en
            ? "Times are UTC. Positions and eclipse contacts are computed. Terrain contrast, eclipse colors, horizons and the star field are illustrative. Clouds and city lights are static textures."
            : "Časy jsou v UTC. Polohy i okamžiky zatmění jsou vypočtené. Kontrast terénu, barvy zatmění, horizont a hvězdné pozadí jsou ilustrační. Mraky a světla měst vycházejí ze statických map."}
        </p>
        <div className="lunar-sources">
          <a href="https://svs.gsfc.nasa.gov/4720/">NASA SVS (LROC / LOLA)</a>
          <a href="https://www.solarsystemscope.com/textures/">
            Solar System Scope (CC BY 4.0)
          </a>
          <a href="https://github.com/cosinekitty/astronomy">
            Astronomy Engine
          </a>
          <a href="/planets/credits.txt">{en ? "Credits" : "Autoři"}</a>
        </div>
      </details>
    </article>
  );
}
