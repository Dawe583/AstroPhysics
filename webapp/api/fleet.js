// Fixed upstream and shared edge cache to respect the GP update interval.
export default async function fleet(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  try {
    const upstream = await fetch(
      "https://celestrak.org/NORAD/elements/gp.php?GROUP=active&FORMAT=csv",
      { signal: AbortSignal.timeout(18000) },
    );
    if (!upstream.ok) throw Error();
    const text = await upstream.text();
    if (
      !text.startsWith("OBJECT_NAME,") ||
      text.length < 100000 ||
      text.length > 4300000
    )
      throw Error();
    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Cache-Control",
      "public, max-age=900, s-maxage=7200, stale-while-revalidate=1800",
    );
    res.end(text);
  } catch {
    res.status(503).end();
  }
}
