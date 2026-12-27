import { timingSafeEqual } from "node:crypto";
import { list, put, get, del } from "@vercel/blob";

const chunk = 3 * 1024 * 1024;
const prefix = "archive/";
const options = { access: "private", addRandomSuffix: false, contentType: "application/octet-stream" };

async function inventory(path) {
  const files = [];
  let cursor;
  do {
    const page = await list({ prefix: path, cursor });
    files.push(...page.blobs);
    cursor = page.cursor;
  } while (cursor);
  return files;
}

// Part zero is written last. Only complete uploads appear in the catalogue.
function descriptor(value) {
  const [name, size, lastModified, source] = JSON.parse(Buffer.from(value, "base64url").toString());
  if (typeof name !== "string" || !/\.(pdf|md|txt|csv)$/i.test(name)
    || !Number.isSafeInteger(size) || size < 0 || size > 512 * 1024 ** 2
    || !Number.isSafeInteger(lastModified)) throw Error();
  return { name, size, lastModified, drive: /^[a-f0-9]{64}$/.test(source) };
}

export default async function archive(req, res) {
  res.setHeader("Cache-Control", "private, no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  const secret = process.env.ARCHIVE_SECRET;
  const auth = Buffer.from(req.headers.authorization || "");
  const expected = Buffer.from("Bearer " + secret);
  if (!secret || auth.length !== expected.length || !timingSafeEqual(auth, expected))
    return res.status(401).end();

  const id = req.headers["x-file"];
  try {
    if (!id && req.method === "GET") {
      const blobs = await inventory(prefix);
      return res.json(blobs.flatMap(({ pathname }) => {
        const [key, part] = pathname.slice(prefix.length).split("/");
        if (part !== "0") return [];
        return [{ id: key, ...descriptor(key.split(".")[1]) }];
      }));
    }
    if (typeof id !== "string" || !/^[a-f0-9]{64}\.[\w-]{1,850}$/.test(id)) return res.status(400).end();
    const path = prefix + id + "/";
    if (req.method === "DELETE") {
      const paths = (await inventory(path)).map(b => b.pathname);
      if (paths.length) await del(paths);
      return res.status(204).end();
    }
    const { size } = descriptor(id.split(".")[1]);
    const part = Number(req.headers["x-part"]);
    if (!Number.isInteger(part) || part < 0 || part >= Math.max(1, Math.ceil(size / chunk)))
      return res.status(400).end();
    if (req.method === "PUT") {
      if (!Buffer.isBuffer(req.body) || req.body.length !== Math.min(chunk, size - part * chunk))
        return res.status(400).end();
      await put(path + part, req.body, { ...options, allowOverwrite: true });
      return res.status(204).end();
    }
    if (req.method !== "GET") return res.status(405).end();
    const blob = await get(path + part, { access: "private", useCache: false });
    if (!blob?.stream) return res.status(404).end();
    res.setHeader("Content-Type", options.contentType);
    return res.end(Buffer.from(await new Response(blob.stream).arrayBuffer()));
  } catch {
    return res.status(502).end();
  }
}
