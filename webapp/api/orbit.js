const ids = new Set(["25544", "20580", "48274"]);
export default async function orbit(req, res) {
  const id = req.query.id;
  if (req.method !== "GET" || !ids.has(id)) return res.status(400).end();
  const sources = [
    [
      "CelesTrak",
      "https://celestrak.org/NORAD/elements/gp.php?CATNR=" + id + "&FORMAT=TLE",
    ],
    ["TLE API", "https://tle.ivanstanojevic.me/api/tle/" + id],
  ];
  for (const [provider, url] of sources) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
      if (!response.ok) continue;
      const body = await response.text();
      const data = provider === "TLE API" ? JSON.parse(body) : null;
      const [one, two] = data
        ? [data.line1, data.line2]
        : body.trim().split(/\r?\n/).slice(-2);
      if (
        ![one, two].every(
          (line, i) => line?.length === 69 && line.startsWith(i + 1 + " " + id),
        )
      )
        continue;
      res.setHeader(
        "Cache-Control",
        "public, max-age=600, s-maxage=7200, stale-while-revalidate=3600",
      );
      return res.json({ one, two, provider });
    } catch {
      continue;
    }
  }
  return res.status(503).end();
}
