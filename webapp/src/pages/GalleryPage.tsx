import { useState, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/store";
import { Stage } from "@/components/space/Scene";
import { models, poster, type Model } from "@/components/space/models";
import {
  catalogue,
  collection,
  groups,
  kinds,
} from "@/components/space/catalogue";
import "@/styles/gallery.css";

const normalize = (q: string) =>
  q.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
const number = (n: number) => String(n).padStart(2, "0");
const slug = (m: Model) => m.slice(1) || "transit";

export default function GalleryPage() {
  const en = useI18n((s) => s.language === "en"),
    lang = en ? 1 : 0;
  const [params, setParams] = useSearchParams();
  const active =
    collection.find((m) => slug(m) === params.get("model")) ?? "/prehled";
  const [query, search] = useState("");
  const [group, filter] = useState(-1);
  const [focus, expand] = useState(false);
  const preview = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const matches = collection.filter(
    (m) =>
      (group === -1 || catalogue[m][0] === group) &&
      normalize(models[m].join(" ")).includes(normalize(query)),
  );
  const [, kind, cs, eng, to] = catalogue[active];
  function select(m: Model) {
    setParams({ model: slug(m) }, { replace: true, preventScrollReset: true });
    if (window.innerWidth <= 850)
      preview.current?.scrollIntoView({ block: "start" });
  }
  function step(delta: number) {
    const pos = matches.indexOf(active);
    const next =
      pos === -1
        ? delta === 1
          ? 0
          : matches.length - 1
        : (pos + delta + matches.length) % matches.length;
    select(matches[next]);
    if (!focus && window.innerWidth > 850)
      list.current
        ?.querySelectorAll("button")
        [next]?.scrollIntoView({ block: "nearest" });
  }
  const hint = en ? "Find a model" : "Hledat model";
  return (
    <div
      className="universe exhibit"
      onKeyDown={(e) => {
        if (e.key === "Escape") expand(false);
      }}
    >
      <header>
        <h1>{en ? "Universe in 3D" : "Vesmír ve 3D"}</h1>
        <Link to="/studio/sandbox">
          <SlidersHorizontal size={17} />
          {en ? "Simulation studio" : "Simulační studio"}
          <ArrowUpRight size={16} />
        </Link>
      </header>
      <div className="showroom" data-focus={focus}>
        <section ref={preview}>
          <div className="cosmic-frame">
            <div className="caption">
              <small>
                {number(collection.indexOf(active) + 1)}　/　{collection.length}
                　 ·　{kinds[kind][lang]}
              </small>
              <h2 aria-live="polite">{models[active][lang]}</h2>
            </div>
            <button
              className="focus-toggle"
              aria-pressed={focus}
              aria-label={en ? "Focus mode" : "Režim soustředění"}
              onClick={() => expand(!focus)}
            >
              {focus ? <Minimize2 size={19} /> : <Maximize2 size={19} />}
            </button>
            <motion.div
              key={active}
              className="exhibit-stage"
              initial={{ opacity: 0.45 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              <Stage route={active} inline gallery />
            </motion.div>
            <div className="model-nav">
              <button
                disabled={!matches.length}
                onClick={() => step(-1)}
                aria-label={en ? "Previous model" : "Předchozí model"}
              >
                <ChevronLeft />
              </button>
              <span>
                {en
                  ? "Drag or use the arrow keys"
                  : "Otáčej tažením nebo šipkami"}
              </span>
              <button
                disabled={!matches.length}
                onClick={() => step(1)}
                aria-label={en ? "Next model" : "Další model"}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          <footer>
            <p>{en ? eng : cs}</p>
            <Link to={to}>
              {en ? "Open section" : "Otevřít sekci"} <ArrowUpRight size={17} />
            </Link>
          </footer>
        </section>
        <aside hidden={focus}>
          <label className="model-search">
            <Search size={18} />
            <input
              aria-label={hint}
              placeholder={hint}
              type="search"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
            <output>{matches.length}</output>
          </label>
          <select
            aria-label={en ? "Category" : "Kategorie"}
            value={group}
            onChange={(e) => filter(+e.target.value)}
          >
            <option value={-1}>
              {en ? "All categories" : "Všechny kategorie"}
            </option>
            {groups.map((g, i) => (
              <option value={i} key={i}>
                {g[lang]}
              </option>
            ))}
          </select>
          <div className="model-list" ref={list}>
            {!matches.length && (
              <button
                onClick={() => {
                  search("");
                  filter(-1);
                }}
              >
                {en
                  ? "No results · clear filters"
                  : "Bez výsledků · zrušit filtry"}
              </button>
            )}
            {matches.map((key) => (
              <button
                key={key}
                aria-pressed={key === active}
                onClick={() => select(key)}
              >
                <img
                  alt=""
                  src={poster(key)}
                  width="72"
                  height="52"
                  loading="lazy"
                />
                <span>
                  {models[key][lang]}
                  <small>{kinds[catalogue[key][1]][lang]}</small>
                </span>
              </button>
            ))}
          </div>
        </aside>
      </div>
      <figure className="photo-note">
        <img
          src="/cosmos/wheel.png"
          loading="lazy"
          alt={en ? "Cartwheel Galaxy" : "Galaxie Kolo od vozu"}
        />
        <figcaption>
          <small>WEBB　 /　 NIRCam + MIRI</small>
          <h2>{en ? "Cartwheel Galaxy" : "Galaxie Kolo od vozu"}</h2>
          <p>
            {en
              ? "Look for the bright inner ring and the larger outer ring. Both formed after another galaxy passed through the disk."
              : "Najdi jasný vnitřní prstenec a větší vnější prstenec. Oba vznikly po průletu jiné galaxie diskem."}
          </p>
          <a
            target="_blank"
            rel="noreferrer"
            href="https://science.nasa.gov/asset/webb/cartwheel-galaxy-nircam-and-miri-composite-image/"
          >
            NASA, ESA, CSA, STScI, Webb ERO Production Team ↗
          </a>
        </figcaption>
      </figure>
      <figure className="photo-note">
        <img
          src="/cosmos/sombrero.jpg"
          loading="lazy"
          alt={
            en
              ? "Sombrero galaxy and its dust lane"
              : "Galaxie Sombrero s prachovým pásem"
          }
        />
        <figcaption>
          <small>HUBBLE　 /　 M104</small>
          <h2>{en ? "Sombrero Galaxy" : "Galaxie Sombrero"}</h2>
          <p>
            {en
              ? "A dark lane of dust cuts across the bright central bulge of this nearly edge-on galaxy."
              : "Tmavý pás prachu protíná jasnou centrální výduť galaxie, kterou vidíme téměř z boku."}
          </p>
          <a
            target="_blank"
            rel="noreferrer"
            href="https://science.nasa.gov/asset/hubble/the-majestic-sombrero-galaxy-m104/"
          >
            NASA · Hubble Heritage Team (STScI/AURA) ↗
          </a>
        </figcaption>
      </figure>
    </div>
  );
}
