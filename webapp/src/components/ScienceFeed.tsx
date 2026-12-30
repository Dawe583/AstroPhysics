import { SaveFinding } from "./SaveFinding";
import { useEffect, useState } from "react";
import {
  RefreshCw,
  ArrowUpRight,
  Activity,
  Radio,
  Sun,
  Magnet,
  Atom,
} from "lucide-react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { motion } from "framer-motion";
import { useI18n } from "@/lib/i18n/store";
import {
  sources,
  samples,
  stories,
  type Channel,
  type Metric,
} from "@/lib/spaceFeed";
import snapshot from "@/data/space-snapshot.json";

function useChannel<T extends { time: number }>(
  id: Channel,
  refresh: number,
  parse: (data: unknown) => T[],
) {
  const [state, set] = useState(() => ({
    items: parse(id === "wind" ? [] : snapshot[id]),
    online: false,
    loading: true,
    checked: 0,
  }));
  useEffect(() => {
    let active = true;
    const ctrl = new AbortController();
    let pending = false;
    async function load() {
      if (document.hidden || pending) return;
      pending = true;
      set((s) => ({ ...s, loading: true }));
      const timeout = new AbortController();
      const timer = setTimeout(
        () => timeout.abort(),
        id === "papers" ? 28000 : 12000,
      );
      try {
        const res = await fetch(sources[id], {
          signal: AbortSignal.any([ctrl.signal, timeout.signal]),
          referrerPolicy: "no-referrer",
        });
        if (!res.ok) throw Error();
        const items = parse(await res.json());
        if (!items.length) throw Error();
        if (active)
          set({ items, online: true, loading: false, checked: Date.now() });
      } catch {
        if (active) set((s) => ({ ...s, online: false, loading: false }));
      } finally {
        pending = false;
        clearTimeout(timer);
      }
    }
    const start = setTimeout(load, 0);
    const period = id === "papers" || id === "news" ? 900000 : 300000;
    let next = document.hidden ? 0 : Date.now() + period;
    function check() {
      if (!document.hidden && Date.now() >= next) {
        next = Date.now() + period;
        void load();
      }
    }
    const interval = setInterval(check, 30000);
    window.addEventListener("online", load);
    document.addEventListener("visibilitychange", check);
    return () => {
      active = false;
      ctrl.abort();
      clearTimeout(start);
      clearInterval(interval);
      window.removeEventListener("online", load);
      document.removeEventListener("visibilitychange", check);
    };
  }, [id, refresh, parse]);
  return state;
}
const metrics = {
  wind: {
    cs: "Sluneční vítr",
    en: "Solar wind",
    unit: "km/s",
    Icon: Activity,
    parse: (d: unknown) => samples("wind", d),
  },
  kp: {
    cs: "Geomagnetický index",
    en: "Geomagnetic index",
    unit: "Kp",
    Icon: Magnet,
    parse: (d: unknown) => samples("kp", d),
  },
  x: {
    cs: "Rentgenový tok",
    en: "X-ray flux",
    unit: "W/m²",
    Icon: Sun,
    parse: (d: unknown) => samples("x", d),
  },
  p: {
    cs: "Tok protonů ≥10 MeV",
    en: "Protons ≥10 MeV",
    unit: "pfu",
    Icon: Atom,
    parse: (d: unknown) => samples("p", d),
  },
};
function Reading({ id, refresh }: { id: Metric; refresh: number }) {
  const { language } = useI18n(),
    en = language === "en";
  const meta = metrics[id];
  const { items, online, loading, checked } = useChannel(
    id,
    refresh,
    meta.parse,
  );
  const [selected, select] = useState<number | null>(null);
  if (!items.length)
    return (
      <div className={"measure " + id}>
        <span>
          <meta.Icon size={18} />
          {meta[language]}
        </span>
        <small role="status">
          {loading ? "…" : en ? "No data available" : "Data nedostupná"}
        </small>
      </div>
    );
  const point = items.findIndex((i) => i.time === selected);
  const index = point < 0 ? items.length - 1 : point;
  const sample = items[index];
  const last = items[items.length - 1];
  const values = items.map((p) => p.value);
  const lo = Math.min(...values),
    hi = Math.max(...values);
  const fresh =
    online && Math.abs(checked - last.time) < (id === "kp" ? 7 : 1) * 3600000;
  const stamp = new Date(last.time).toISOString();
  const format = (v: number) =>
    v.toLocaleString(en ? "en-US" : "cs-CZ", { maximumSignificantDigits: 3 });
  const power = last.value > 0 ? Math.floor(Math.log10(last.value)) : 0;
  const points = values.map((v, i) => [
    (i * 124) / Math.max(values.length - 1, 1),
    hi === lo ? 20 : 37 - ((v - lo) / (hi - lo)) * 34,
  ]);
  const line = points.map((pair) => pair.join(",")).join(" ");
  return (
    <Dialog.Root onOpenChange={() => select(null)}>
      <Dialog.Trigger className={"measure " + id}>
        <span>
          <meta.Icon size={18} />
          {meta[language]}
        </span>
        <span className="measure-value">
          <strong>
            {id === "x" ? (
              <>
                {format(last.value / 10 ** power)} × 10<sup>{power}</sup>
              </>
            ) : (
              format(last.value)
            )}
          </strong>{" "}
          {meta.unit}
          <svg viewBox="0 0 124 40" aria-hidden="true">
            <motion.polyline
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8 }}
              stroke="currentColor"
              fill="none"
              strokeWidth="1.7"
              points={line}
            />
          </svg>
        </span>
        <small data-fresh={fresh}>
          {!fresh &&
            (loading
              ? en
                ? "Checking · "
                : "Ověřuji · "
              : en
                ? "Archive · "
                : "Archiv · ")}
          {stamp.slice(0, 10)}　{stamp.slice(11, 16)} UTC
        </small>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="orrery-back" />
        <Dialog.Content className="plot-detail">
          <div className="mission-row">
            <Dialog.Title>{meta[language]}</Dialog.Title>
            <Dialog.Close aria-label={en ? "Close" : "Zavřít"}>
              <X />
            </Dialog.Close>
          </div>
          <Dialog.Description>
            {id === "wind"
              ? en
                ? "Solar wind plasma speed near the Sun–Earth L1 point."
                : "Rychlost plazmatu slunečního větru poblíž bodu L1 mezi Zemí a Sluncem."
              : id === "kp"
                ? en
                  ? "Planetary magnetic activity on a scale from 0 to 9, in three-hour intervals."
                  : "Planetární magnetická aktivita na stupnici 0 až 9 ve tříhodinových intervalech."
                : id === "x"
                  ? en
                    ? "Solar X-ray flux in the 0.1–0.8 nm band, measured by GOES."
                    : "Tok slunečního rentgenového záření v pásmu 0,1–0,8 nm ze satelitů GOES."
                  : en
                    ? "GOES proton flux above 10 MeV. One pfu is one proton per cm², second and steradian."
                    : "Tok protonů od 10 MeV ze satelitů GOES. Jednotka pfu odpovídá jednomu protonu na cm², sekundu a steradián."}
          </Dialog.Description>
          <output>
            {new Date(sample.time).toISOString().slice(0, 16).replace("T", " ")}{" "}
            UTC　 ·　
            {sample.value.toLocaleString(en ? "en" : "cs", {
              maximumSignificantDigits: 4,
              notation: id === "x" ? "scientific" : "standard",
            })}{" "}
            {meta.unit}
          </output>
          <svg
            viewBox="0 0 124 40"
            aria-hidden="true"
            onPointerMove={(event) => {
              if (event.pointerType !== "mouse") return;
              const box = event.currentTarget.getBoundingClientRect();
              const pos = Math.round(
                ((event.clientX - box.left) / box.width) * (values.length - 1),
              );
              select(items[pos]?.time ?? null);
            }}
          >
            <polyline
              points={line}
              fill="none"
              stroke="currentColor"
              strokeWidth=".55"
            />
            <path
              d={"M" + points[index][0] + " 0v40"}
              stroke="currentColor"
              strokeWidth=".24"
            />
            <circle
              cx={points[index][0]}
              cy={points[index][1]}
              r="1.45"
              fill="currentColor"
            />
          </svg>
          <input
            aria-label={en ? "Sample" : "Vzorek"}
            type="range"
            min={0}
            max={items.length - 1}
            value={index}
            onChange={(event) => select(items[+event.target.value].time)}
          />
          <small>
            {en ? "Sample" : "Vzorek"} {index + 1} / {items.length} ·{" "}
            {en ? "Range" : "Rozsah"} {format(lo)} – {format(hi)} {meta.unit}
          </small>
          <SaveFinding
            tag="NOAA"
            title={meta[language] + " · " + new Date(sample.time).toISOString()}
            body={
              sample.value +
              " " +
              meta.unit +
              "\nNOAA SWPC · " +
              (fresh
                ? en
                  ? "Updated"
                  : "Aktualizováno"
                : en
                  ? "Archive"
                  : "Archiv") +
              "\n" +
              sources[id]
            }
          />
          <a href={sources[id]} target="_blank" rel="noreferrer">
            NOAA SWPC · JSON ↗
          </a>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
const parsers = {
  news: (d: unknown) => stories("news", d),
  papers: (d: unknown) => stories("papers", d),
};
function Headlines({
  id,
  refresh,
}: {
  id: keyof typeof parsers;
  refresh: number;
}) {
  const en = useI18n((s) => s.language === "en");
  const { items, loading, online } = useChannel(id, refresh, parsers[id]);
  const [more, setMore] = useState(false);
  return (
    <div className="headlines">
      <small role="status">
        {id === "news" ? "Spaceflight News API" : "Crossref"} ·{" "}
        {loading
          ? en
            ? "Checking sources…"
            : "Ověřuji zdroje…"
          : online
            ? en
              ? "Checked every 15 min"
              : "Kontrola každých 15 min"
            : en
              ? "Source unavailable · saved headlines"
              : "Zdroj nedostupný · uložené titulky"}
      </small>
      {items.slice(0, more ? 10 : 4).map((article) => (
        <div className="headline-record" key={article.url}>
          <a href={article.url} target="_blank" rel="noreferrer">
            <time>{new Date(article.time).toISOString().slice(0, 10)}</time>
            <span lang="en">{article.title}</span>
            <small>{article.site}</small>
            <ArrowUpRight size={18} />
          </a>
          <SaveFinding
            title={article.title}
            tag={id}
            body={
              article.site +
              " · " +
              new Date(article.time).toISOString().slice(0, 10) +
              "\n" +
              article.url
            }
          />
        </div>
      ))}
      {items.length > 4 && (
        <button aria-expanded={more} onClick={() => setMore(!more)}>
          {more
            ? en
              ? "Show less"
              : "Zobrazit méně"
            : en
              ? "More headlines"
              : "Další titulky"}
        </button>
      )}
    </div>
  );
}
export function ScienceFeed() {
  const en = useI18n((s) => s.language === "en");
  const [refresh, setRefresh] = useState(0);
  const [id, select] = useState<keyof typeof parsers>("papers");
  return (
    <>
      <div className="mission-row">
        <h2>
          <Activity size={21} />
          {en ? "Space weather" : "Kosmické počasí"}
        </h2>
        <button
          onClick={() => setRefresh((r) => r + 1)}
          aria-label={en ? "Refresh data and news" : "Obnovit data a zprávy"}
        >
          NOAA SWPC{" "}
          <motion.span
            key={refresh}
            initial={{ rotate: refresh ? -270 : 0 }}
            animate={{ rotate: 0 }}
          >
            <RefreshCw size={16} />
          </motion.span>
        </button>
      </div>
      <div className="instruments">
        {(["kp", "x", "p", "wind"] as const).map((key) => (
          <Reading key={key} id={key} refresh={refresh} />
        ))}
      </div>
      <div className="mission-row">
        <h2>
          <Radio size={22} />
          {en ? "Science feed" : "Novinky z vědy"}
        </h2>
        <div className="channels">
          <button
            aria-pressed={id === "papers"}
            onClick={() => select("papers")}
          >
            {en ? "Papers" : "Publikace"}
          </button>
          <button aria-pressed={id === "news"} onClick={() => select("news")}>
            {en ? "Spaceflight" : "Kosmonautika"}
          </button>
        </div>
      </div>
      <Headlines key={id} id={id} refresh={refresh} />
    </>
  );
}
