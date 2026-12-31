// Fixed NASA TAP query. No client-supplied SQL or upstream URL.
export default async function planets(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  const url = new URL("https://exoplanetarchive.ipac.caltech.edu/TAP/sync");
  url.searchParams.set("format", "json");
  url.searchParams.set("query",
    "select top 40 pl_name,hostname,pl_orbper,pl_rade,disc_year,rowupdate from ps where default_flag=1 order by rowupdate desc,pl_name");
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(18000) });
    if (!response.ok) throw Error();
    const rows = await response.json();
    if (!Array.isArray(rows) || !rows.length || !rows.every(row =>
      typeof row.pl_name === "string" && typeof row.hostname === "string" &&
      typeof row.rowupdate === "string")) throw Error();
    res.setHeader("Cache-Control", "public, max-age=600, s-maxage=21600, stale-while-revalidate=86400");
    return res.json({ rows, source: url.href, fetched: new Date().toISOString() });
  } catch {
    return res.status(503).end();
  }
}
