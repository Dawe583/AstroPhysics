import { useEffect, useRef, useState } from "react";
import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
} from "pdfjs-dist";
import worker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
GlobalWorkerOptions.workerSrc = worker;

export default function PdfDesk({
  file,
  en,
  url,
}: {
  file: File;
  en: boolean;
  url: string;
}) {
  const [doc, setDoc] = useState<PDFDocumentProxy>(),
    [page, go] = useState(1),
    [failed, fail] = useState(false);
  const [query, search] = useState(""),
    [hits, result] = useState<number[]>([]),
    [text, read] = useState("");
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let active = true;
    const task = file
      .arrayBuffer()
      .then((data) => getDocument({ data, useSystemFonts: true }));
    task
      .then((t) => t.promise)
      .then(
        (pdf) => {
          if (active) setDoc(pdf);
        },
        () => {
          if (active) fail(true);
        },
      );
    return () => {
      active = false;
      void task.then((t) => t.destroy()).catch(() => {});
    };
  }, [file]);
  useEffect(() => {
    if (!doc) return;
    let active = true,
      stop = () => {};
    doc
      .getPage(page)
      .then(async (sheet) => {
        if (!active || !canvas.current) return;
        const node = canvas.current;
        const viewport = sheet.getViewport({
          scale: Math.min(2, 1550 / sheet.getViewport({ scale: 1 }).width),
        });
        node.width = viewport.width;
        node.height = viewport.height;
        const task = sheet.render({ canvas: node, viewport });
        stop = () => task.cancel();
        await task.promise;
        const content = await sheet.getTextContent();
        if (active)
          read(
            content.items
              .map((item) => ("str" in item ? item.str : ""))
              .join(" "),
          );
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
      stop();
    };
  }, [doc, page]);
  useEffect(() => {
    if (!doc || !query.trim()) return;
    let active = true;
    const timer = setTimeout(async () => {
      const pages = [];
      try {
        for (let n = 1; n <= doc.numPages && active; n++) {
          const data = await (await doc.getPage(n)).getTextContent();
          if (
            data.items
              .map((item) => ("str" in item ? item.str : ""))
              .join(" ")
              .toLowerCase()
              .includes(query.trim().toLowerCase())
          )
            pages.push(n);
        }
        if (active) result(pages);
      } catch {
        if (active) fail(true);
      }
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, doc]);
  if (failed) return <iframe src={url} title={file.name} />;
  const parts = query.trim()
    ? text.split(
        new RegExp(
          "(" + query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")",
          "gi",
        ),
      )
    : [text];
  return (
    <div className="pdfdesk">
      <header>
        <button disabled={page <= 1} onClick={() => go(page - 1)}>
          ←
        </button>
        {page} / {doc?.numPages ?? "…"}
        <button
          disabled={!doc || page >= doc.numPages}
          onClick={() => go(page + 1)}
        >
          →
        </button>
        <input
          placeholder={en ? "Search PDF" : "Hledat v PDF"}
          value={query}
          onChange={(e) => {
            result([]);
            search(e.target.value);
          }}
        />
      </header>
      {query && (
        <header>
          {hits.length} ×{" "}
          {hits.map((n) => (
            <button key={n} onClick={() => go(n)}>
              {n}
            </button>
          ))}
        </header>
      )}
      {query && (
        <pre>{parts.map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p))}</pre>
      )}
      <canvas ref={canvas} aria-label={file.name} />
    </div>
  );
}
