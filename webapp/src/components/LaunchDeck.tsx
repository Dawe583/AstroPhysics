import {Approaches} from "./Approaches";
import { SolarBulletins } from "./SolarBulletins";
import { worlds } from "@/lib/worlds";
import { useSearchParams } from "react-router-dom";
import { lazy, Suspense, useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import * as Dialog from "@radix-ui/react-dialog";
import { CubeIcon } from "@phosphor-icons/react/dist/csr/Cube";
import { PlanetIcon } from "@phosphor-icons/react/dist/csr/Planet";
import {
  ArrowUpRight,
  ArrowRight,
  Clapperboard,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  X,
  RotateCcw,
  Expand,
  Orbit,
  Telescope,
  Eclipse,
  Boxes,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import { stations } from "@/lib/studio";
import { ScienceFeed } from "./ScienceFeed";
import type { View } from "./space/Planet";
import "@/styles/studio.css";

const ignoreReady = () => {};
const Planet = lazy(() => import("./space/Planet"));
const LunarLink = lazy(() => import("./space/LunarLink"));
const stationArt = {
  lens: "compact-objects",
  scale: "dark-matter",
  stars: "star",
  worlds: "world",
  math: "viz",
  epoch: "explosion",
  live: "pulsar",
  mission: "install",
  network: "research",
  sandbox: "nbody",
};
const shortcuts = [
  ["/sky", "Hvězdná mapa", "Star map", Telescope, "sky"],
  ["/studio/lens", "Černá díra", "Black hole", Eclipse, "hole"],
  ["/kepler", "Keplerovy dráhy", "Kepler orbits", Orbit, "orbit"],
  ["/gallery", "Vesmír ve 3D", "Universe in 3D", Boxes, "galaxy"],
] as const;
const initial = {
  pitch: 0.32,
  roll: 0.36,
  zoom: 1,
  angle: 0,
  light: 0.36,
  playing: false,
  reset: 0,
};
export function LaunchDeck() {
  const { language } = useI18n(),
    en = language === "en";
  const reduced = useReducedMotion();
  const [params, setParams] = useSearchParams();
  const pick = worlds.findIndex((w) => w.id === params.get("planet"));
  const index = pick < 0 ? 2 : pick;
  const picker = useRef<HTMLDivElement>(null);

  const [view, setView] = useState<View>(initial);
  const [open, setOpen] = useState(false);
  const [clean, setClean] = useState(false);
  const [ready, setReady] = useState(false);
  const drag = useRef<{ x: number; y: number; start: View } | null>(null);
  const world = worlds[index];
  const change = (n: number) => {
    setView(initial);
    const next = (n + worlds.length) % worlds.length;
    const updated = new URLSearchParams(params);
    updated.set("planet", worlds[next].id);
    setParams(updated, { replace: true, preventScrollReset: true });
  };
  useEffect(() => {
    const strip = picker.current;
    const item = strip?.children[index] as HTMLElement | undefined;
    if (item && strip && strip.scrollTo)
      strip.scrollTo({
        left: item.offsetLeft - strip.clientWidth / 2 + item.clientWidth / 2,
        behavior: reduced ? "instant" : "smooth",
      });
  }, [index, reduced]);
  function step(direction: number) {
    setReady(false);
    change(index + direction);
    setView({
      ...initial,
      zoom: 0.88,
      cinema: view.cinema,
      playing: view.playing,
    });
  }
  const num = (n: number) => n.toLocaleString(en ? "en-US" : "cs-CZ");
  const scene = (interactive: boolean) => (
    <div
      className="globe"
      style={{ backgroundImage: "url(/planets/" + world.id + ".webp)" }}
      onPointerDown={(e) => {
        if (interactive && ready) {
          drag.current = { x: e.clientX, y: e.clientY, start: view };
          e.currentTarget.setPointerCapture(e.pointerId);
        }
      }}
      onLostPointerCapture={() => (drag.current = null)}
      onPointerMove={(e) => {
        if (!drag.current || !interactive) return;
        const { x, y, start } = drag.current;
        setView({
          ...start,
          playing: false,
          angle: Math.min(1, Math.max(-1, start.angle - (e.clientX - x) / 460)),
          roll: Math.min(
            3.15,
            Math.max(-3.15, start.roll - (e.clientY - y) / 185),
          ),
        });
      }}
    >
      <Suspense fallback={null}>
        <Planet
          key={world.id}
          id={world.id}
          view={interactive ? view : initial}
          onReady={interactive ? setReady : ignoreReady}
        />
      </Suspense>
    </div>
  );
  return (
    <section className="mission">
      <h1 className="sr-only">{en ? "Observatory" : "Observatoř"}</h1>
      <Dialog.Root
        open={open}
        onOpenChange={(v) => {
          setReady(false);
          setOpen(v);
          setClean(false);
          setView({ ...initial, playing: v && !reduced, zoom: 0.88 });
        }}
      >
        <div
          className="feature"
          data-world={world.id}
          onPointerMove={(e) => {
            if (reduced || open || e.pointerType !== "mouse") return;
            const box = e.currentTarget.getBoundingClientRect();
            const x = (e.clientX - box.left) / box.width - 0.5,
              y = (e.clientY - box.top) / box.height - 0.5;
            e.currentTarget.style.setProperty("--dx", x * 15 + "px");
            e.currentTarget.style.setProperty("--dy", y * 12 + "px");
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--dx");
            e.currentTarget.style.removeProperty("--dy");
          }}
        >
          <motion.div
            key={world.id}
            className="planet-window"
            initial={reduced ? false : { opacity: 0.4, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
          >
            {!open && scene(false)}
          </motion.div>
          <div className="feature-info">
            <div className="locator">
              <PlanetIcon size={22} weight="duotone" />
              {en ? "Solar System" : "Sluneční soustava"} <i /> 0{world.n}
            </div>
            <motion.div
              key={index}
              aria-live="polite"
              initial={reduced ? false : { y: 7, opacity: 0.65 }}
              animate={{ y: 0, opacity: 1 }}
            >
              <h2>{world[language]}</h2>
              <p>{world.desc[+en]}</p>
            </motion.div>
            <div className="world-actions">
              <Dialog.Trigger className="explore">
                <CubeIcon size={21} />
                {en ? "Explore in 3D" : "Prozkoumat ve 3D"}
              </Dialog.Trigger>
              <Link to={"/kepler?planet=" + world.id}>
                <Orbit size={19} />
                {en ? "Orbit" : "Dráha"}
              </Link>
            </div>
          </div>
          {world.id === "earth" && (
            <Suspense fallback={null}>
              <LunarLink en={en} />
            </Suspense>
          )}
          <div className="paging">
            <button
              aria-label={en ? "Previous planet" : "Předchozí planeta"}
              onClick={() => change(index - 1)}
            >
              <ChevronLeft />
            </button>
            <span className="world-count">0{world.n} / 08</span>
            <button
              aria-label={en ? "Next planet" : "Další planeta"}
              onClick={() => change(index + 1)}
            >
              <ChevronRight />
            </button>
          </div>
          <Dialog.Trigger
            className="maximize"
            aria-label={en ? "Expand" : "Zvětšit"}
          >
            <Expand size={18} />
          </Dialog.Trigger>
        </div>
        <div
          ref={picker}
          className="world-strip"
          role="group"
          aria-label={en ? "Planets" : "Planety"}
        >
          {worlds.map((w, i) => (
            <button
              type="button"
              key={w.id}
              aria-pressed={i === index}
              onClick={() => change(i)}
            >
              <img
                src={"/planets/icons/" + w.id + ".webp"}
                alt=""
                width="42"
                height="42"
              />
              <span>{w[language]}</span>
              {i === index && (
                <motion.i
                  layoutId="picked-world"
                  transition={{ type: "spring", stiffness: 300, damping: 28 }}
                />
              )}
            </button>
          ))}
        </div>
        <Dialog.Portal>
          <Dialog.Overlay className="orrery-back" />
          <Dialog.Content className="orrery" data-clean={clean && ready}>
            <div className="mission-row">
              <Dialog.Title>{world[language]}</Dialog.Title>
              <Dialog.Close aria-label={en ? "Close" : "Zavřít"}>
                <X />
              </Dialog.Close>
            </div>
            <Dialog.Description>
              {en ? "Mean radius" : "Střední poloměr"} {num(world.r)} km　 ·　
              {en ? "Orbit" : "Oběžná doba"} {num(world.year)}{" "}
              {en ? "yr" : world.year === 1 ? "rok" : "roku"}
            </Dialog.Description>
            {scene(true)}
            <div className="flight-strip">
              <button
                aria-label={en ? "Previous planet" : "Předchozí planeta"}
                onClick={() => step(-1)}
              >
                <ChevronLeft size={18} />
              </button>
              {ready && (
                <>
                  <button
                    aria-pressed={!!view.cinema}
                    onClick={() =>
                      setView({
                        ...initial,
                        zoom: 0.88,
                        cinema: !view.cinema,
                        playing: !view.cinema,
                        reset: view.reset + 1,
                      })
                    }
                  >
                    <Clapperboard size={17} />
                    {en ? "Cinema" : "Film"}
                  </button>
                  <button
                    aria-label={en ? "Hide controls" : "Skrýt ovládání"}
                    aria-pressed={clean}
                    onClick={() => setClean(!clean)}
                  >
                    <SlidersHorizontal size={18} />
                  </button>
                  {clean && (
                    <button
                      aria-label={
                        view.playing
                          ? en
                            ? "Pause"
                            : "Pozastavit"
                          : en
                            ? "Play"
                            : "Spustit"
                      }
                      onClick={() =>
                        setView({ ...view, playing: !view.playing })
                      }
                    >
                      {view.playing ? <Pause size={18} /> : <Play size={18} />}
                    </button>
                  )}
                </>
              )}
              <button
                aria-label={en ? "Next planet" : "Další planeta"}
                onClick={() => step(1)}
              >
                <ChevronRight size={18} />
              </button>
            </div>
            {ready ? (
              <div className="dial-panel">
                <button
                  aria-label={
                    view.playing
                      ? en
                        ? "Pause"
                        : "Pozastavit"
                      : en
                        ? "Rotate"
                        : "Otáčet"
                  }
                  onClick={() => setView({ ...view, playing: !view.playing })}
                >
                  {view.playing ? <Pause /> : <Play />}
                </button>
                {(
                  [
                    ["roll", "Sklon", "Tilt", -3.15, 3.15],
                    ["pitch", "Pohled", "Elevation", 0.04, 1.56],
                    ["zoom", "Přiblížení", "Zoom", 0.55, 2],
                    ["light", "Světlo", "Light", -1, 2],
                    ["angle", "Rotace", "Rotation", -1, 1],
                  ] as const
                ).map(([k, cs, eng, min, max]) => (
                  <label key={k}>
                    {en ? eng : cs}
                    <input
                      type="range"
                      min={min}
                      max={max}
                      step=".01"
                      value={view[k]}
                      onChange={(e) =>
                        setView({ ...view, [k]: +e.target.value })
                      }
                    />
                  </label>
                ))}
                <button
                  aria-label="Reset"
                  onClick={() =>
                    setView({ ...initial, zoom: 0.88, reset: view.reset + 1 })
                  }
                >
                  <RotateCcw />
                </button>
              </div>
            ) : (
              <p>
                {en
                  ? "Static preview · 3D requires WebGL 2"
                  : "Statický náhled · 3D vyžaduje WebGL 2"}
              </p>
            )}
            <small>
              {en
                ? "Illustration · rotation not to scale"
                : "Ilustrace · zrychlená rotace"}{" "}
              ·{" "}
              <a
                target="_blank"
                rel="noreferrer"
                href={"https://science.nasa.gov/" + world.id + "/facts/"}
              >
                NASA ↗
              </a>{" "}
              ·{" "}
              <a
                target="_blank"
                rel="noreferrer"
                href="https://www.solarsystemscope.com/textures/"
              >
                Solar System Scope · CC BY 4.0 ↗
              </a>
            </small>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <div className="mission-row">
        <h2>{en ? "Explore" : "Průzkum"}</h2>
        <Link to="/studio">
          {en ? "Open studio" : "Otevřít studio"} <ArrowRight size={17} />
        </Link>
      </div>
      <div className="ports">
        {shortcuts.map(([to, cs, eng, Icon, art]) => (
          <Link key={to} to={to}>
            <div className={"port-art " + art} />
            <span>
              <Icon size={20} />
              {en ? eng : cs}
              <ArrowUpRight size={18} />
            </span>
          </Link>
        ))}
      </div>
      <Link to="/experiments" className="experiment-entry">
        <Orbit size={31} />
        <span>
          {en ? "Experiment atlas" : "Atlas experimentů"}
          <small>
            {en ? "80 interactive models" : "80 interaktivních modelů"}
          </small>
        </span>
        <ArrowUpRight size={22} />
      </Link>
      <Link to="/studio/scale" className="night-entry">
        <Orbit size={25} />
        <span>
          {en ? "Solar System atlas" : "Atlas sluneční soustavy"}
          <small>{en ? "Planet positions by date" : "Polohy planet podle data"}</small>
        </span>
        <ArrowUpRight size={19} />
      </Link>
      <Link to="/studio/live" className="night-entry">
        <Telescope size={25} />
        <span>
          {en ? "Plan an observation" : "Naplánovat pozorování"}
          <small>
            {en
              ? "Planet positions over the next 24 hours"
              : "Polohy planet na příštích 24 hodin"}
          </small>
        </span>
        <ArrowUpRight size={19} />
      </Link>
      <Link className="night-entry" to="/mission-control"><Orbit size={22}/><span>Mission Control<small>{en?"Active satellites in 3D":"Aktivní družice ve 3D"}</small></span><ArrowUpRight size={19}/></Link>
      <Link className="night-entry" to="/signals"><Telescope size={22}/><span>{en?"Science desk":"Vědecká observatoř"}<small>TESS · Webb · Hubble · Chandra</small></span><ArrowUpRight size={19}/></Link>
      <ScienceFeed />
      <SolarBulletins en={en}/>
      <Approaches en={en}/>
      <div className="mission-row">
        <h2>{en ? "Simulation studio" : "Simulační studio"}</h2>
        <Link to="/prehled">
          {en ? "My overview" : "Můj přehled"} <ArrowRight size={17} />
        </Link>
      </div>
      <nav className="station-grid">
        {stations.map((s) => (
          <Link key={s[0]} to={"/studio/" + s[0]}>
            <img
              aria-hidden="true"
              loading="lazy"
              src={"/models/" + stationArt[s[0]] + ".webp"}
              alt=""
            />
            {s[en ? 2 : 1]}
            <ArrowUpRight size={16} />
          </Link>
        ))}
      </nav>
    </section>
  );
}
