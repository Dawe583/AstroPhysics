import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
function Thumb({ doc, n }: { doc: PDFDocumentProxy; n: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true;
    let stop = () => {};
    doc
      .getPage(n)
      .then((sheet) => {
        if (!live || !ref.current) return;
        const canvas = ref.current;
        const base = sheet.getViewport({ scale: 1 });
        const viewport = sheet.getViewport({
          scale: 180 / Math.max(base.width, base.height),
        });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const task = sheet.render({ canvas, viewport });
        stop = () => task.cancel();
        return task.promise;
      })
      .catch(() => {});
    return () => {
      live = false;
      stop();
    };
  }, [doc, n]);
  return <canvas ref={ref} aria-hidden="true" />;
}
export function PageStrip({
  doc,
  page,
  go,
  en,
}: {
  doc: PDFDocumentProxy;
  page: number;
  go: (n: number) => void;
  en: boolean;
}) {
  const [open, toggle] = useState(false);
  const start = Math.max(1, Math.min(doc.numPages - 4, page - 2));
  return (
    <details
      onToggle={(e) => toggle(e.currentTarget.open)}
      className="page-notes"
    >
      <summary>{en ? "Nearby pages" : "Okolní stránky"}</summary>
      {open && (
        <div className="pdf-strip">
          {Array.from(
            { length: Math.min(5, doc.numPages) },
            (_, i) => start + i,
          ).map((n) => (
            <button key={n} onClick={() => go(n)} aria-pressed={page === n}>
              <Thumb doc={doc} n={n} />
              {n}
            </button>
          ))}
        </div>
      )}
    </details>
  );
}
