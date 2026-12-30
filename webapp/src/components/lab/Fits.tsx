import { useRef, useState } from "react";
function decode(buffer: ArrayBuffer) {
  const view = new DataView(buffer);
  const header = new Map<string, string>();
  const decoder = new TextDecoder("ascii");
  let pos = 0;
  for (; pos < Math.min(buffer.byteLength, 1048576);) {
    const card = decoder.decode(new Uint8Array(buffer, pos, 80));
    pos += 80;
    const key = card.slice(0, 8).trim();
    if (key === "END") {
      header.set("END", "1");
      break;
    }
    if (card[8] === "=") header.set(key, card.slice(10).split("/")[0].trim());
  }
  const number = (key: string, fallback = NaN) =>
    Number(header.get(key)?.replace("D", "E") ?? fallback);
  const w = number("NAXIS1"),
    h = number("NAXIS2"),
    bits = number("BITPIX");
  const size = Math.abs(bits) / 8;
  pos = Math.ceil(pos / 2880) * 2880;
  if (
    header.get("SIMPLE") !== "T" ||
    !header.has("END") ||
    number("NAXIS") !== 2 ||
    ![8, 16, 32, -32, -64].includes(bits) ||
    ![w, h].every((n) => Number.isInteger(n) && n > 0 && n <= 8192) ||
    w * h > 16000000 ||
    pos + w * h * size > buffer.byteLength
  )
    throw Error();
  const zero = number("BZERO", 0),
    scale = number("BSCALE", 1),
    blank = number("BLANK");
  function pixel(i: number) {
    const offset = pos + size * i;
    const raw =
      bits === 8
        ? view.getUint8(offset)
        : bits === 16
          ? view.getInt16(offset)
          : bits === 32
            ? view.getInt32(offset)
            : bits === -32
              ? view.getFloat32(offset)
              : view.getFloat64(offset);
    return bits > 0 && raw === blank ? NaN : raw * scale + zero;
  }
  const sample = [];
  for (let i = 0; i < w * h; i += Math.ceil((w * h) / 30000)) {
    const x = pixel(i);
    if (Number.isFinite(x)) sample.push(x);
  }
  if (!sample.length) throw Error();
  sample.sort((a, b) => a - b);
  const lo = sample[Math.floor(sample.length * 0.01)],
    hi = sample[Math.floor(sample.length * 0.995)];
  const ratio = Math.min(1, 1800 / Math.max(w, h));
  const image = new ImageData(
    Math.max(1, Math.round(w * ratio)),
    Math.max(1, Math.round(h * ratio)),
  );
  for (let y = 0; y < image.height; y++)
    for (let x = 0; x < image.width; x++) {
      const val = pixel(
        (h - 1 - Math.floor(y / ratio)) * w + Math.floor(x / ratio),
      );
      const light =
        (255 * Math.asinh(15 * Math.max(0, (val - lo) / (hi - lo || 1)))) /
        Math.asinh(15);
      const index = 4 * (y * image.width + x);
      image.data[index] = image.data[index + 1] = image.data[index + 2] = light;
      image.data[index + 3] = 255;
    }
  return { image, w, h, bits };
}
export function Fits({ en }: { en: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [caption, set] = useState("");
  const [busy, wait] = useState(false);
  return (
    <section className="nm-raised p-5 md:col-span-2">
      <h3>FITS · {en ? "Primary image" : "Primární snímek"}</h3>
      <p>2D · BITPIX 8, 16, 32, −32, −64 · ≤ 64 MiB · ≤ 16 MP · asinh</p>
      <input
        aria-label="FITS"
        type="file"
        accept=".fits,.fit,.fts"
        disabled={busy}
        onChange={async (event) => {
          const file = event.target.files?.[0];
          if (!file) return;
          wait(true);
          set("");
          try {
            if (file.size > 64 * 1024 ** 2) throw Error();
            const { image, w, h, bits } = decode(await file.arrayBuffer());
            const node = canvas.current;
            if (!node) return;
            node.width = image.width;
            node.height = image.height;
            node.getContext("2d")!.putImageData(image, 0, 0);
            set(w + " × " + h + " · BITPIX " + bits);
          } catch {
            if (canvas.current) canvas.current.width = 0;
            set(
              en
                ? "Invalid or unsupported FITS"
                : "Nepodporovaný nebo neplatný FITS",
            );
          } finally {
            wait(false);
          }
        }}
      />
      <p role="status">{busy ? "…" : caption}</p>
      <canvas
        ref={canvas}
        width="0"
        style={{ maxWidth: "100%", maxHeight: "70dvh" }}
        aria-label="FITS"
      />
    </section>
  );
}
