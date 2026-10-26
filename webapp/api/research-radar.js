const ACTOR_ID = "u182g0KpqTcupc8zq";
const API = "https://api.apify.com/v2";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const token = process.env.APIFY_TOKEN;
  if (!token) return res.status(503).json({ error: "Research radar is not configured" });

  try {
    const headers = { Authorization: `Bearer ${token}` };
    const runResponse = await fetch(`${API}/acts/${ACTOR_ID}/runs/last?status=SUCCEEDED`, { headers });
    if (!runResponse.ok) throw new Error(`Apify run lookup returned ${runResponse.status}`);
    const { data: run } = await runResponse.json();
    const dataResponse = await fetch(
      `${API}/datasets/${run.defaultDatasetId}/items?clean=true&format=json&limit=100&desc=true`,
      { headers },
    );
    if (!dataResponse.ok) throw new Error(`Apify dataset lookup returned ${dataResponse.status}`);

    res.setHeader("Cache-Control", "s-maxage=900, stale-while-revalidate=3600");
    return res.status(200).json({
      run: { startedAt: run.startedAt, finishedAt: run.finishedAt, status: run.status },
      items: await dataResponse.json(),
    });
  } catch {
    return res.status(502).json({ error: "Could not load the latest Apify research results" });
  }
}
