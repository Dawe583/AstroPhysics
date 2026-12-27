export type Entry = Pick<File, "name" | "size" | "lastModified"> & { id?: string; drive?: boolean };
const chunk = 3 * 1024 * 1024;

async function request(key: string, method: string, id = "", part = 0, body?: Blob) {
  const response = await fetch("/api/archive", {
    method, cache: "no-store", body,
    headers: {
      Authorization: "Bearer " + key, "X-File": id, "X-Part": String(part),
      "Content-Type": "application/octet-stream",
    },
  });
  if (!response.ok) throw Error(String(response.status));
  return response;
}

async function digest(blob: Blob) {
  const hash = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  return Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
}

export async function catalogue(key: string): Promise<Entry[]> {
  const entries: Entry[] = await (await request(key, "GET")).json();
  return entries.sort((a,b) => b.lastModified - a.lastModified || a.name.localeCompare(b.name));
}

export async function uploadFile(key: string, file: File) {
  if (file.size > 512 * 1024 ** 2) throw Error("413");
  const metadata = JSON.stringify([file.name, file.size, file.lastModified]);
  const encoded = btoa(String.fromCharCode(...new TextEncoder().encode(metadata)))
    .replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  const id = await digest(file) + "." + encoded;
  for (let i = Math.max(0, Math.ceil(file.size / chunk) - 1); i >= 0; i--) {
    await request(key, "PUT", id, i, file.slice(i * chunk, (i + 1) * chunk));
  }
  return id;
}

export async function downloadFile(key: string, entry: Entry) {
  const parts: Blob[] = [];
  for (let i = 0; i < Math.max(1, Math.ceil(entry.size / chunk)); i++) {
    parts.push(await (await request(key, "GET", entry.id, i)).blob());
  }
  const file = new File(parts, entry.name, { lastModified: entry.lastModified });
  if (file.size !== entry.size || await digest(file) !== entry.id?.split(".")[0]) throw Error();
  return file;
}

export const deleteFile = (key: string, id: string) => request(key, "DELETE", id);
