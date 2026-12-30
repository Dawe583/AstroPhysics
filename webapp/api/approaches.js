export default async function approaches(req, res) {
  if (req.method !== "GET") return res.status(405).end();
  try {
    const response = await fetch(
      "https://ssd-api.jpl.nasa.gov/cad.api?date-min=now&date-max=%2B30&dist-max=0.05&sort=date&limit=12",
      { signal: AbortSignal.timeout(12000) },
    );
    if (!response.ok) throw Error();
    const { fields, data, count } = await response.json();
    if (
      String(count) !== "0" &&
      (!Array.isArray(data) ||
        !["des", "cd", "dist", "v_rel"].every((key) => fields.includes(key)))
    )
      throw Error();
    const rows = (data ?? []).map((row) => ({
      name: row[fields.indexOf("des")],
      date: row[fields.indexOf("cd")],
      au: Number(row[fields.indexOf("dist")]),
      speed: Number(row[fields.indexOf("v_rel")]),
    }));
    res.setHeader("Cache-Control", "public, max-age=300, s-maxage=3600");
    return res.json(rows);
  } catch {
    return res.status(503).end();
  }
}
