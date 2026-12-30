import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
export function ScanPage({
  doc,
  page,
  en,
  save,
  value,
}: {
  doc: PDFDocumentProxy;
  page: number;
  en: boolean;
  save: (s: string) => void;
  value?: string;
}) {
  const [status, set] = useState("");
  const job = useRef<AbortController | null>(null);
  useEffect(() => () => job.current?.abort(), []);
  async function run() {
    const control = new AbortController();
    job.current = control;
    set(en ? "Preparing…" : "Připravuji…");
    try {
      const sheet = await doc.getPage(page);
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
      control.signal.addEventListener("abort", () => render.cancel());
      await render.promise;
      const { createWorker } = await import("tesseract.js");
      if (control.signal.aborted) return;
      const worker = await createWorker(["ces", "eng"], 1, {
        workerPath: "/ocr/worker.min.js",
        langPath: "/ocr",
        corePath: "/ocr",
        logger: (m) => {
          if (!control.signal.aborted && m.status === "recognizing text")
            set(Math.round(m.progress * 100) + " %");
        },
      });
      if (control.signal.aborted) {
        await worker.terminate();
        return;
      }
      control.signal.addEventListener("abort", () => void worker.terminate());
      try {
        const { data } = await worker.recognize(canvas);
        if (!control.signal.aborted) {
          save(data.text.trim());
          set(
            data.text.trim() ? "" : en ? "No text detected" : "Text nenalezen",
          );
        }
      } finally {
        if (!control.signal.aborted) await worker.terminate();
      }
    } catch {
      if (!control.signal.aborted)
        set(en ? "OCR failed" : "Rozpoznání selhalo");
    } finally {
      if (job.current === control) job.current = null;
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
              set("");
            } else void run();
          }}
        >
          {job.current
            ? en
              ? "Cancel"
              : "Zrušit"
            : (en ? "Scan page" : "Rozpoznat stránku") + " · OCR"}
        </button>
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
            onChange={(e) => save(e.target.value)}
          />
        </details>
      )}
    </div>
  );
}
