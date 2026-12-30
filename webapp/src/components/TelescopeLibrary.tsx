import { useEffect, useState } from "react";
import { SaveFinding } from "./SaveFinding";
type Frame = {
  title: string;
  url: string;
  source: string;
  date: string;
  credit: string;
  caption: string;
};
type Entry = {
  data?: {
    title: string;
    nasa_id: string;
    date_created: string;
    center: string;
    description: string;
    photographer?: string;
  }[];
  links?: { href: string; rel: string }[];
};
function unpack(item: Entry): Frame[] {
  const meta = item.data?.[0],
    href = item.links?.find((l) => l.rel === "preview")?.href;
  if (
    !meta?.nasa_id ||
    !meta.title ||
    !href?.startsWith("https://images-assets.nasa.gov/")
  )
    return [];
  return [
    {
      title: meta.title,
      url: href,
      source:
        "https://images.nasa.gov/details/" + encodeURIComponent(meta.nasa_id),
      date: meta.date_created?.slice(0, 10) ?? "",
      credit: [meta.center, meta.photographer].filter(Boolean).join(" · "),
      caption: (meta.description || "").replace(/<[^>]*>/g, "").slice(0, 650),
    },
  ];
}
export function TelescopeLibrary({ en }: { en: boolean }) {
  const [mission, pick] = useState("James Webb Space Telescope");
  const [frames, load] = useState<Frame[]>();
  const [index, focus] = useState(0);
  const [retry, again] = useState(0);
  useEffect(() => {
    const ctrl = new AbortController();
    const timeout = setTimeout(() => ctrl.abort(), 16000);
    let active = true;
    load(undefined);
    focus(0);
    const query = new URLSearchParams({
      q: mission,
      media_type: "image",
      page_size: "48",
    });
    fetch("https://images-api.nasa.gov/search?" + query, {
      signal: ctrl.signal,
      referrerPolicy: "no-referrer",
    })
      .then(async (response) => {
        if (!response.ok) throw Error();
        const data = await response.json();
        const list: Frame[] = data.collection.items.flatMap(unpack);
        if (active) load(list.slice(0, 12));
      })
      .catch(() => {
        if (active) load([]);
      })
      .finally(() => clearTimeout(timeout));
    return () => {
      active = false;
      ctrl.abort();
      clearTimeout(timeout);
    };
  }, [mission, retry]);
  const frame = frames?.[index];
  return (
    <section className="frames">
      <h2>{en ? "Telescope archive" : "Archiv dalekohledů"}</h2>
      <p>
        NASA Image and Video Library ·{" "}
        {en
          ? "Archive search, including illustrations"
          : "Výběr z archivu včetně ilustrací"}
      </p>
      <div className="signal-switch">
        {[
          "James Webb Space Telescope",
          "Hubble Space Telescope",
          "Chandra X-ray Observatory",
        ].map((m, i) => (
          <button key={m} aria-pressed={mission === m} onClick={() => pick(m)}>
            {["Webb", "Hubble", "Chandra"][i]}
          </button>
        ))}
      </div>
      {frame ? (
        <>
          <div className="frame-reader">
            <img
              src={frame.url}
              alt={frame.title}
              referrerPolicy="no-referrer"
            />
            <div>
              <small>
                {frame.date} · {frame.credit}
              </small>
              <h3 lang="en">{frame.title}</h3>
              <p lang="en">{frame.caption}</p>
              <div className="signal-switch">
                <a href={frame.source} target="_blank" rel="noreferrer">
                  NASA ↗
                </a>
                <SaveFinding
                  title={frame.title}
                  body={[frame.credit, frame.date, frame.source].join("\n")}
                  tag="NASA"
                />
              </div>
            </div>
          </div>
          <div className="filmstrip">
            {frames?.map((f, i) => (
              <button
                key={f.source}
                aria-pressed={index === i}
                onClick={() => focus(i)}
              >
                <img
                  loading="lazy"
                  alt={f.title}
                  src={f.url}
                  referrerPolicy="no-referrer"
                />
              </button>
            ))}
          </div>
        </>
      ) : frames ? (
        <div role="status">
          {en ? "No images available" : "Snímky se nepodařilo načíst"}{" "}
          <button onClick={() => again(retry + 1)}>
            {en ? "Retry" : "Zkusit znovu"}
          </button>
        </div>
      ) : (
        <p role="status">{en ? "Searching NASA…" : "Hledám v archivu NASA…"}</p>
      )}
    </section>
  );
}
