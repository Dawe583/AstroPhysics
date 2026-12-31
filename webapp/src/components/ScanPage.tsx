import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
export function ScanPage({
  doc,
  page,
  en,
  save,
  ocr,
}: {
  doc: PDFDocumentProxy;
  page: number;
  en: boolean;
  save: (n: number, s: string, preserve: boolean) => void;
  ocr: Record<number, string>;
}) {
  const value = ocr[page];
  const [running, busy] = useState(false);
  const [status, set] = useState("");
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  async function run(batch = false) {
    if (job.current) return;
    const pages = batch
      ? Array.from({ length: doc.numPages }, (_, i) => i + 1).filter(n => !Object.hasOwn(ocr, n))
      : [page];
    if (!pages.length) return;
    let current = page;
    let done = 0;
    busy(true);
    const control = new AbortController();
    job.current = control;
    set(en ? "Preparing…" : "Připravuji…");
    try {
      const { createWorker } = await import("tesseract.js");
      if (control.signal.aborted) return;
      const worker = await createWorker(["ces", "eng"], 1, {
        workerPath: "/ocr/worker.min.js",
        langPath: "/ocr",
        corePath: "/ocr",
        logger: (m) => {
          if (!control.signal.aborted && m.status === "recognizing text")
            set(current + " / " + doc.numPages + " · " + Math.round(m.progress * 100) + " %");
        },
      });
      if (control.signal.aborted) {
        await worker.terminate();
        return;
      }
      control.signal.addEventListener("abort", () => void worker.terminate());
      try {
        for (current of pages) {
          if (control.signal.aborted) return;
          set(current + " / " + doc.numPages);
          const sheet = await doc.getPage(current);
          if (control.signal.aborted) return;
          const { width, height } = sheet.getViewport({ scale: 1 });
          const viewport = sheet.getViewport({
            scale: Math.min(
              2200 / width,
              4000 / height,
              Math.sqrt(6000000 / (width * height)),
            ),
          });
          const canvas = document.createElement("canvas");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          const render = sheet.render({ canvas, viewport });
          const cancel = () => render.cancel();
          control.signal.addEventListener("abort", cancel);
          try {
            await render.promise;
          } finally {
            control.signal.removeEventListener("abort", cancel);
          }
          if (control.signal.aborted) return;
          const { data } = await worker.recognize(canvas);
          canvas.width = canvas.height = 0;
          if (control.signal.aborted) return;
          const text = data.text.trim();
          if (text || batch) save(current, text, batch);
          done++;
          if (!batch) set(text ? "" : en ? "No text detected" : "Text nenalezen");
        }
        if (batch) set((en ? "Pages processed: " : "Zpracované strany: ") + done);
      } finally {
        if (!control.signal.aborted) await worker.terminate();
      }
    } catch {
      if (!control.signal.aborted)
        set(en ? "OCR failed" : "Rozpoznání selhalo");
    } finally {
      if (job.current === control) {
        job.current = null;
        busy(false);
      }
    }
  }
  return (
    <div className="scan-page">
      <header>
        <button
          onClick={() => {
            if (job.current) {
              job.current.abort();
              job.current = null;
              busy(false);
              set(en ? "Stopped" : "Zastaveno");
            } else void run();
          }}
        >
          {running
            ? en
              ? "Cancel"
              : "Zrušit"
            : (en ? "Scan page" : "Rozpoznat stránku") + " · OCR"}
        </button>
        {!running && (
          <button onClick={() => void run(true)}
            disabled={Object.keys(ocr).length >= doc.numPages}>
            {en ? "OCR remaining pages" : "OCR zbývajících stran"} · {doc.numPages - Object.keys(ocr).length}
          </button>
        )}
        <small role="status">{status || "CZ + EN"}</small>
      </header>
      {value !== undefined && (
        <details open>
          <summary>
            {en ? "OCR draft · verify equations" : "Přepis OCR · ověř vzorce"}
          </summary>
          <textarea
            className="compare"
            aria-label="OCR"
            value={value}
            onChange={(e) => save(page, e.target.value, false)}
          />
        </details>
      )}
    </div>
  );
}
