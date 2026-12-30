import { useState } from "react";
import { Link } from "react-router-dom";
import { skyLink } from "@/lib/skyLink";
import { worlds } from "@/lib/worlds";

type RecordItem = { id: string; planet: string; at: string; note: string };
const key = "astro.observations.v1";
function load(): RecordItem[] {
  const rows: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
  if (
    !Array.isArray(rows) ||
    !rows.every(
      (r) =>
        r &&
        typeof r.id === "string" &&
        typeof r.note === "string" &&
        typeof r.at === "string" &&
        Number.isFinite(Date.parse(r.at)) &&
        worlds.some((w) => w.id === r.planet),
    )
  )
    throw Error();
  return rows;
}
export function SkyLog({
  planet,
  date,
  en,
}: {
  planet: string;
  date: Date;
  en: boolean;
}) {
  const [entries, update] = useState<RecordItem[] | null>(() => {
    try {
      return load();
    } catch {
      return null;
    }
  });
  const [error, fail] = useState(false);
  const [note, write] = useState("");
  function save(change: (current: RecordItem[]) => RecordItem[]) {
    try {
      const next = change(load());
      localStorage.setItem(key, JSON.stringify(next));
      update(next);
      fail(false);
      return true;
    } catch {
      fail(true);
      return false;
    }
  }
  return (
    <details className="sky-log">
      <summary>
        {en ? "Observing log" : "Pozorovací deník"} · {entries?.length ?? "–"}
      </summary>
      <small>
        {en
          ? "Saved in this browser without location."
          : "Ukládá se v tomto prohlížeči bez polohy."}
      </small>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (
            note.trim() &&
            save((rows) => [
              {
                id: crypto.randomUUID(),
                planet,
                at: date.toISOString(),
                note: note.trim(),
              },
              ...rows,
            ])
          )
            write("");
        }}
      >
        <textarea
          aria-label={en ? "Observation" : "Pozorování"}
          placeholder={
            en
              ? "Equipment, seeing, details…"
              : "Vybavení, stav oblohy, detaily…"
          }
          value={note}
          maxLength={4000}
          onChange={(event) => write(event.target.value)}
        />
        <div className="night-jump">
          <button disabled={!note.trim()}>
            {en ? "Save entry" : "Uložit záznam"}
          </button>
        </div>
      </form>
      {(error || !entries) && (
        <p role="alert">
          {en ? "Local storage unavailable" : "Místní úložiště není dostupné"}
        </p>
      )}
      {entries?.map((row) => {
        const world = worlds.find((w) => w.id === row.planet)!;
        const at = new Date(row.at);
        return (
          <article key={row.id}>
            <Link to={skyLink("scale", row.planet, at)}>
              {en ? world.en : world.cs} ·{" "}
              {at.toLocaleString(en ? "en-GB" : "cs-CZ")} ↗
            </Link>
            <p>{row.note}</p>
            <div className="night-jump">
              <button
                onClick={() => {
                  if (confirm(en ? "Delete entry?" : "Smazat záznam?"))
                    save((rows) => rows.filter((r) => r.id !== row.id));
                }}
              >
                {en ? "Delete" : "Smazat"}
              </button>
            </div>
          </article>
        );
      })}
    </details>
  );
}
