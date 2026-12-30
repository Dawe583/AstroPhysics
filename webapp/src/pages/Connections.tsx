import { useState } from "react";
import { Link } from "react-router-dom";
import { useDashboard } from "@/store";
import { useI18n } from "@/lib/i18n/store";
import { QUIZ_CARDS } from "@/lib/learn/quizbank";
import { topicInfo } from "@/lib/learn/topics";
import { loadSrsStore, masteredCount, isDue } from "@/lib/learn/srs";
import { MathFormula } from "@/components/ui/MathFormula";
import { SaveFinding } from "@/components/SaveFinding";
import "@/styles/connections.css";
const subjects = [
  [
    "Nebeská mechanika",
    "/mission-control",
    "SGP4",
    "orbit",
    "Dynamika",
    "Mechanika",
  ],
  [
    "Dynamika",
    "/kepler",
    "SGP4",
    "materials",
    "Nebeská mechanika",
    "Exoplanety",
  ],
  ["Exoplanety", "/signals", "TESS", "systems", "Dynamika", "Pozorování"],
  ["Pozorování", "/sky", "NASA", "projects", "Exoplanety", "Spektrum"],
  ["Spektrum", "/lab?tab=spektrum", "NASA", "learn", "Pozorování", "Hvězdy"],
  ["Hvězdy", "/studio/stars", "NOAA", "star", "Spektrum", "Obecná relativita"],
  [
    "Obecná relativita",
    "/studio/lens",
    "relativity",
    "compact-objects",
    "Hvězdy",
    "Kosmologie",
  ],
  [
    "Kosmologie",
    "/studio/epoch",
    "cosmology",
    "research",
    "Obecná relativita",
    "Mechanika",
  ],
  [
    "Mechanika",
    "/experiments",
    "SGP4",
    "nbody",
    "Kosmologie",
    "Nebeská mechanika",
  ],
];
export default function Connections() {
  const en = useI18n((s) => s.language === "en");
  const notes = useDashboard((s) => s.notes);
  const [store] = useState(loadSrsStore);
  const stats = subjects.map(([name]) => {
    const cards = QUIZ_CARDS.filter((c) => c.topic === name);
    return {
      cards,
      due: cards.filter((c) => store.cards[c.id] && isDue(store, c.id)).length,
      seen: cards.filter((c) => store.cards[c.id]).length,
      learned: masteredCount(
        store,
        cards.map((c) => c.id),
      ),
    };
  });
  const recommended = stats.reduce(
    (a, b, i) => (b.due > stats[a].due ? i : a),
    0,
  );
  const [index, focus] = useState(recommended);
  const [position, set] = useState(0);
  function choose(i: number) {
    focus(i);
    set(0);
  }
  const label = (s: string) => (en ? topicInfo[s].en : s);
  const [name, url, tag, model, ...links] = subjects[index];
  const { cards, due, seen, learned } = stats[index];
  const card = cards[position];
  const found = notes.filter(
    (n) => n.tags.includes(tag) || n.tags.includes(name),
  );
  return (
    <div className="connections">
      <h1>{en ? "Knowledge map" : "Mapa znalostí"}</h1>
      <div className="reference-tools">
        {stats[recommended].due > 0 && (
          <button onClick={() => choose(recommended)}>
            {en ? "Most reviews due" : "Nejvíc k opakování"} ·{" "}
            {label(subjects[recommended][0])}
          </button>
        )}
        <Link to="/materials?group=1">
          {en ? "All equations" : "Všechny vzorce"} ↗
        </Link>
        <Link to="/research">{en ? "Notebook" : "Zápisník"} ↗</Link>
      </div>
      <div className="connect-grid">
        <div className="connect-map">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle
              cx="50"
              cy="50"
              r="36"
              stroke="#92bbff66"
              strokeDasharray="1 1"
              strokeWidth=".2"
              fill="none"
            />
            {subjects.map(([topic], i) => {
              const a = (i * 2 * Math.PI) / subjects.length;
              return (
                <line
                  key={topic}
                  x1="50"
                  y1="50"
                  x2={50 + 36 * Math.sin(a)}
                  y2={50 - 36 * Math.cos(a)}
                  stroke={
                    links.includes(topic)
                      ? "#ffd291"
                      : index === i
                        ? "#86fbea"
                        : "#779bcc33"
                  }
                  strokeWidth=".35"
                />
              );
            })}
          </svg>
          <img
            src={
              model === "orbit"
                ? "/planets/orbit.webp"
                : "/models/" + model + ".webp"
            }
            alt=""
          />
          {subjects.map(([topic], i) => {
            const a = (i * 2 * Math.PI) / subjects.length;
            return (
              <button
                key={topic}
                style={{
                  left: 50 + 36 * Math.sin(a) + "%",
                  top: 50 - 36 * Math.cos(a) + "%",
                }}
                aria-pressed={i === index}
                data-linked={links.includes(topic)}
                onClick={() => choose(i)}
              >
                {label(topic)}
              </button>
            );
          })}
        </div>
        <article>
          <small>
            {seen}/{cards.length} {en ? "seen" : "probráno"} · {learned}{" "}
            {en ? "mastered" : "zvládnuto"} · {due} {en ? "due" : "k opakování"}
          </small>
          <progress max={cards.length} value={seen} aria-label={label(name)} />
          <h2>{label(name)}</h2>
          <div className="reference-tools">
            <Link to={url}>{en ? "Explore" : "Prozkoumat"} ↗</Link>
            <Link to={"/learn?topic=" + topicInfo[name].id}>
              {en ? "Practice" : "Procvičit"} →
            </Link>
          </div>
          <p>{card.front}</p>
          {card.equation && <MathFormula display tex={card.equation} />}
          <div className="reference-tools">
            <button
              aria-label={en ? "Previous" : "Předchozí"}
              onClick={() => set((position + cards.length - 1) % cards.length)}
            >
              ←
            </button>
            {position + 1} / {cards.length}
            <button
              aria-label={en ? "Next" : "Další"}
              onClick={() => set((position + 1) % cards.length)}
            >
              →
            </button>
            {card.equation && (
              <SaveFinding
                title={card.front}
                tag={name}
                body={"$" + card.equation + "$\n" + card.back}
              />
            )}
          </div>
          <small>{en ? "Related topics" : "Související témata"}</small>
          <div className="reference-tools">
            {links.map((topic) => (
              <button
                key={topic}
                onClick={() =>
                  choose(subjects.findIndex((s) => s[0] === topic))
                }
              >
                {label(topic)}
              </button>
            ))}
          </div>
          <details>
            <summary>
              {en ? "Notebook" : "Zápisník"} · {tag} / {name} · {found.length}
            </summary>
            {found.map((n) => (
              <details key={n.id}>
                <summary>{n.title}</summary>
                <p>{n.content}</p>
              </details>
            ))}
          </details>
        </article>
      </div>
    </div>
  );
}
