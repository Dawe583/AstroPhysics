const swpc = "https://services.swpc.noaa.gov/";
export const sources = {
  wind: swpc + "products/solar-wind/plasma-2-hour.json",
  kp: swpc + "products/noaa-planetary-k-index.json",
  x: swpc + "json/goes/primary/xrays-1-day.json",
  p: swpc + "json/goes/primary/integral-protons-1-day.json",
  news: "https://api.spaceflightnewsapi.net/v4/articles/?limit=10",
  papers:
    "https://api.crossref.org/journals/0004-637X/works?sort=published&order=desc&rows=10&select=title,DOI,published",
};
export type Channel = keyof typeof sources;
export type Metric = "wind" | "kp" | "x" | "p";
type Row = Record<string, unknown>;
function record(raw: unknown): Row {
  return raw && typeof raw === "object" ? (raw as Row) : {};
}
function rows(raw: unknown) {
  return Array.isArray(raw) ? raw.map(record) : [];
}
export function samples(id: Metric, raw: unknown) {
  if (id === "wind") {
    if (!Array.isArray(raw) || !Array.isArray(raw[0])) return [];
    const speed = raw[0].indexOf("speed"),
      stamp = raw[0].indexOf("time_tag");
    return raw
      .slice(1)
      .flatMap((row) => {
        if (!Array.isArray(row) || typeof row[stamp] !== "string") return [];
        const value = Number(row[speed]);
        const time = Date.parse(
          row[stamp].replace(" ", "T").replace(/Z?$/, "Z"),
        );
        return Number.isFinite(time) && Number.isFinite(value) && value > 0
          ? [{ time, value }]
          : [];
      })
      .sort((a, b) => a.time - b.time)
      .slice(-90);
  }
  return rows(raw)
    .flatMap((r) => {
      const tag = r.time_tag;
      if (typeof tag !== "string") return [];
      const time = Date.parse(tag.endsWith("Z") ? tag : tag + "Z");
      if (
        (id === "x" && r.energy !== "0.1-0.8nm") ||
        (id === "p" && r.energy !== ">=10 MeV")
      )
        return [];
      const value = id === "kp" ? r.Kp : r.flux;
      if (
        typeof value !== "number" ||
        !Number.isFinite(value) ||
        value < 0 ||
        !Number.isFinite(time) ||
        (id === "kp" && value > 9)
      )
        return [];
      return [{ time, value }];
    })
    .sort((a, b) => a.time - b.time)
    .slice(-90);
}
export function stories(id: "news" | "papers", raw: unknown) {
  const paper = id === "papers";
  const data = record(raw);
  return rows(paper ? record(data.message).items : data.results)
    .flatMap((r) => {
      let title = r.title,
        url = r.url,
        site = r.news_site,
        time = Date.parse(String(r.published_at));
      if (paper) {
        const parts = record(r.published)["date-parts"];
        if (
          !Array.isArray(parts) ||
          !Array.isArray(parts[0]) ||
          parts[0].length !== 3 ||
          typeof r.DOI !== "string" ||
          !r.DOI.startsWith("10.")
        )
          return [];
        const [year, month, day] = parts[0];
        time = Date.UTC(year, month - 1, day);
        site = "The Astrophysical Journal";
        title = Array.isArray(title) ? title[0] : null;
        url = "https://doi.org/" + r.DOI;
      }
      if (
        typeof title !== "string" ||
        !title.trim() ||
        typeof url !== "string" ||
        !url.startsWith("https://") ||
        !URL.canParse(url) ||
        typeof site !== "string" ||
        !Number.isFinite(time)
      )
        return [];
      return [
        {
          title: title
            .replace(/<[^>]*>/g, "")
            .replace(/\s+/g, " ")
            .trim(),
          site,
          time,
          url,
        },
      ];
    })
    .sort((a, b) => b.time - a.time)
    .slice(0, 10);
}
