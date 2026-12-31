import { TransitExercise } from "@/components/TransitExercise";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useI18n } from "@/lib/i18n/store";
import { SaveFinding } from "@/components/SaveFinding";
import { ReportPicker } from "@/components/ReportReader";
import { TelescopeLibrary } from "@/components/TelescopeLibrary";
import { ScienceFeed } from "@/components/ScienceFeed";
import { useDashboard } from "@/store";
import data from "@/data/l98-59-s2.json";
import "@/styles/signals.css";

export default function Signals() {
  const en = useI18n((s) => s.language === "en");
  const [params, update] = useSearchParams();
  const index = Math.max(
    0,
    data.folds.findIndex((f) => f.pl_name === params.get("planet")),
  );
  const fold = data.folds[index],
    rows = fold.biny.body;
  const raw = Number(params.get("sample") ?? 16);
  const sample =
    Number.isInteger(raw) && raw >= 0 && raw < rows.length ? raw : 16;
  const select = (n: number) =>
    update(
      { planet: fold.pl_name, sample: String(n) },
      { replace: true, preventScrollReset: true },
    );
  const depth = data.ephemeris.planety.find(
    (p) => p.pl_name === fold.pl_name,
  )?.pl_trandep;
  const [feed, show] = useState(false);
  const notes = useDashboard((s) => s.notes);
  const [phase, flux, count] = rows[sample];
  const low = Math.min(...rows.map((p) => p[1]), 1),
    high = Math.max(1, ...rows.map((p) => p[1]));
  const X = (i: number) => 20 + (i * 600) / (rows.length - 1);
  const Y = (v: number) => 24 + (158 * (high - v)) / (high - low);
  const time = (days: number) => (days * 24).toFixed(2) + " h";
  const label = time(phase) + " · " + flux.toFixed(6);
  const route =
    "/signals?planet=" + encodeURIComponent(fold.pl_name) + "&sample=" + sample;
  const body = [
    data.product.mast_product,
    "TESS · SPOC · " + fold.pl_name,
    "P = " + fold.period_d + " d",
    "Δt = " + time(phase),
    "PDCSAP / median = " + flux,
    "n = " + count,
    window.location.origin + route,
  ].join("\n");
  return (
    <div className="signals">
      <header>
        <div>
          <small>ASTROPHYSICS / OBSERVATORY</small>
          <h1>{en ? "Science desk" : "Vědecká observatoř"}</h1>
        </div>
        <div className="signal-switch">
          <ReportPicker />
          <Link to="/workspace?tool=data">{en?"Data center":"Datové centrum"}</Link>
          <Link to="/connections">{en?"Knowledge map":"Mapa znalostí"}</Link>
          <Link to="/archive">{en ? "Archive" : "Archiv"}</Link>
          <Link to="/research">
            {en ? "Notes" : "Poznámky"} · {notes.length}
          </Link>
        </div>
      </header>
      <section className="signal-instrument">
        <div className="signal-copy">
          <small>TESS　/　SECTOR 02　/　SPOC</small>
          <h2>{fold.pl_name}</h2>
          <p>
            {en
              ? "When does the star dim? Compare three planets passing in front of it."
              : "Kdy hvězda pohasne? Porovnej průchody tří planet před jejím diskem."}
          </p>
          <div className="signal-switch">
            {data.folds.map((item, i) => (
              <button
                key={item.pl_name}
                aria-label={item.pl_name}
                aria-pressed={index === i}
                onClick={() =>
                  update(
                    { planet: item.pl_name, sample: String(sample) },
                    { replace: true, preventScrollReset: true },
                  )
                }
              >
                {item.pl_name.slice(-1)}
              </button>
            ))}
          </div>
          <dl>
            <div>
              <dt>{en ? "Period" : "Perioda"}</dt>
              <dd>{fold.period_d} d</dd>
            </div>
            <div>
              <dt>{en ? "Duration" : "Trvání"}</dt>
              <dd>{fold.dur_h} h</dd>
            </div>
          </dl>
        </div>
        <div className="signal-chart">
          <small>
            {en
              ? "Folded light curve · archive"
              : "Fázově složená světelná křivka · archiv"}
          </small>
          <svg
            role="img"
            aria-label={
              en ? "Relative flux near transit" : "Relativní tok kolem tranzitu"
            }
            viewBox="0 0 640 220"
            onPointerDown={(event) => {
              const rect = event.currentTarget.getBoundingClientRect();
              select(
                Math.max(
                  0,
                  Math.min(
                    rows.length - 1,
                    Math.round(
                      ((((event.clientX - rect.left) * 640) / rect.width - 20) /
                        600) *
                        (rows.length - 1),
                    ),
                  ),
                ),
              );
            }}
          >
            <defs>
              <linearGradient id="tess-area" x2="0" y2="1">
                <stop stopColor="#52ede2" stopOpacity=".33" />
                <stop offset="1" stopColor="#52ede2" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[24, 64, 104, 144, 184].map((y) => (
              <path key={y} d={"M20 " + y + "h600"} stroke="#bce3ff22" />
            ))}
            <path
              d={"M20 " + Y(1) + "h600"}
              stroke="#adc2ec88"
              strokeDasharray="5 6"
            />
            <path d="M320 16v172" stroke="#f4b77a88" strokeDasharray="5 5" />
            <polygon
              points={
                "20,190 " +
                rows.map((r, i) => X(i) + "," + Y(r[1])).join(" ") +
                " 620,190"
              }
              fill="url(#tess-area)"
            />
            <polyline
              points={rows.map((r, i) => X(i) + "," + Y(r[1])).join(" ")}
              fill="none"
              stroke="#7cf2e4"
              strokeWidth="2"
            />
            {rows.map((r, i) => (
              <circle key={i} cx={X(i)} cy={Y(r[1])} r="3" fill="#a2f6ec" />
            ))}
            <path d={"M" + X(sample) + " 14v174"} stroke="#ffca92" />
            <circle
              r="8"
              cx={X(sample)}
              cy={Y(flux)}
              fill="#ffca92"
              stroke="#080f24"
              strokeWidth="3"
            />
            <g fontSize="16" fill="#becfe7">
              <text x="20" y="212">
                {time(rows[0][0])}
              </text>
              <text x="320" y="212" textAnchor="middle">
                0 h
              </text>
              <text x="620" y="212" textAnchor="end">
                {time(rows.at(-1)![0])}
              </text>
            </g>
          </svg>
          <input
            aria-label={en ? "Sample" : "Vzorek"}
            aria-valuetext={label}
            type="range"
            min={0}
            max={rows.length - 1}
            value={sample}
            onChange={(event) => select(+event.target.value)}
          />
          <output>
            Δt {time(phase)}　 F/Fₘₑd {flux.toFixed(6)}　 n = {count}
          </output>
          <small>
            {en
              ? "Time from mid-transit · relative flux · observations per bin"
              : "Čas od středu tranzitu · relativní tok · počet měření v intervalu"}
          </small>
          <div className="signal-switch">
            <SaveFinding
              title={fold.pl_name + " · " + label}
              body={body}
              tag="TESS"
            />
            <Link to={"/lab?tab=analyza&tess=" + index}>
              {en ? "Analyze data" : "Analyzovat data"} →
            </Link>
          </div>
        </div>
      </section>
      <nav className="signal-path">
        {[
          ["/systems", "Fotometrie", "Photometry"],
          ["/materials?group=1&topic=Exoplanety", "Vzorce", "Equations"],
          ["/learn?topic=exoplanets", "Procvičit", "Practice"],
          ["/mission-control", "Družice", "Satellites"],
          ["/studio/live", "Noční plán", "Night planner"],
          ["/universe", "Měřítka", "Scale"],
        ].map(([to, cs, eng], i) => (
          <Link key={to} to={to}>
            <small>0{i + 1}</small>
            {en ? eng : cs} ↗
          </Link>
        ))}
      </nav>
      {depth != null && (
        <TransitExercise
          key={fold.pl_name}
          planet={fold.pl_name}
          en={en}
          depth={depth}
        />
      )}
      <TelescopeLibrary en={en} />
      <details
        className="mission signal-feed"
        onToggle={(e) => show(e.currentTarget.open)}
      >
        <summary>
          {en
            ? "Space weather, publications and news"
            : "Kosmické počasí, publikace a novinky"}
        </summary>
        {feed && <ScienceFeed />}
      </details>
    </div>
  );
}
