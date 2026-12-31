import { PageStrip } from "./PageStrip";
import { ScanPage } from "./ScanPage";
import { PageNotes } from "./PageNotes";
import { useEffect, useRef, useState } from "react";
import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
} from "pdfjs-dist/legacy/build/pdf.mjs";
import worker from "pdfjs-dist/legacy/build/pdf.worker.min.mjs?url";
GlobalWorkerOptions.workerSrc = worker;

const transcripts = new WeakMap<File, Record<number, string>>();
// Limit the in-memory text index to roughly 8 MiB per open document.
const indexes = new WeakMap<PDFDocumentProxy, Map<number, string>>();
async function embeddedText(doc: PDFDocumentProxy, n: number) {
  const index = indexes.get(doc) ?? new Map<number, string>();
  indexes.set(doc, index);
  const cached = index.get(n);
  if (cached !== undefined) return cached;
  const data = await (await doc.getPage(n)).getTextContent();
  const text = data.items.map(item => "str" in item ? item.str : "").join(" ");
  if (index.size < 512 && text.length <= 8192) index.set(n, text);
  return text;
}

const pages = new WeakMap<File, number>();
export default function PdfDesk({
  file,
  en,
  onPage,
}: {
  file: File;
  en: boolean;
  onPage?: (page: number) => void;
}) {
  const [ocr, store] = useState<Record<number, string>>(
    () => transcripts.get(file) ?? {},
  );
  useEffect(() => {
    transcripts.set(file, ocr);
  }, [file, ocr]);
  useEffect(() => {
    function resume() {
      const saved = transcripts.get(file);
      if (saved) store(saved);
      go(pages.get(file) ?? 1);
    }
    window.addEventListener("astro:reader-closed", resume);
    return () => window.removeEventListener("astro:reader-closed", resume);
  }, [file]);
  const [doc, setDoc] = useState<PDFDocumentProxy>(),
    [page, go] = useState(() => pages.get(file) ?? 1),
    [failed, fail] = useState(false);
  const [query, search] = useState(""),
    [hits, result] = useState<number[]>([]),
    [text, read] = useState("");
  const [zoom, magnify] = useState(1);
  const [password, ask] = useState<{
    submit: (value: string) => void;
    wrong: boolean;
  }>();
  const [scanning, scan] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    read("");
    onPage?.(page);
    pages.set(file, page);
    const sheet = canvas.current?.parentElement;
    if (sheet) sheet.scrollTop = 0;
  }, [file, page, onPage]);
  useEffect(() => {
    let active = true;
    const task = file.arrayBuffer().then((data) => {
      const load = getDocument({ data, useSystemFonts: true });
      load.onPassword = (submit: (value: string) => void, reason: number) => {
        if (active) ask({ submit, wrong: reason === 2 });
      };
      return load;
    });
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
    read("");
    doc
      .getPage(page)
      .then(async (sheet) => {
        if (!active || !canvas.current) return;
        const node = canvas.current;
        const unit = sheet.getViewport({ scale: 1 });
        const viewport = sheet.getViewport({
          scale: Math.min(
            (1550 * zoom) / unit.width,
            3900 / Math.max(unit.width, unit.height),
            Math.sqrt(8000000 / (unit.width * unit.height)),
          ),
        });
        node.width = viewport.width;
        node.height = viewport.height;
        const task = sheet.render({ canvas: node, viewport });
        stop = () => task.cancel();
        await task.promise;
        const content = await embeddedText(doc, page).catch(() => "");
        if (active) read(content);
      })
      .catch(() => {
        if (active) fail(true);
      });
    return () => {
      active = false;
      stop();
    };
  }, [doc, page, zoom]);
  useEffect(() => {
    const needle = query.trim().toLowerCase();
    if (!doc || !needle) {
      scan(false);
      return;
    }
    let active = true;
    scan(true);
    const timer = setTimeout(async () => {
      const pages = [];
      try {
        for (let n = 1; n <= doc.numPages && active; n++) {
          const content = ocr[n] || await embeddedText(doc, n);
          if (content.toLowerCase().includes(needle)) pages.push(n);
        }
        if (active) result(pages);
      } catch {
        if (active) result([]);
      } finally {
        if (active) scan(false);
      }
    }, 350);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query, doc, ocr]);
  if (failed)
    return (
      <p role="alert">
        {en
          ? "Cannot render this PDF. Check the file or try a smaller copy."
          : "PDF nelze zobrazit. Zkontroluj soubor nebo zkus menší kopii."}
      </p>
    );
  if (password)
    return (
      <form
        className="pdfdesk"
        onSubmit={(event) => {
          event.preventDefault();
          password.submit(
            String(new FormData(event.currentTarget).get("pass")),
          );
          ask(undefined);
        }}
      >
        {password.wrong && (
          <p role="alert">{en ? "Incorrect password" : "Nesprávné heslo"}</p>
        )}
        <label>
          {en ? "PDF password" : "Heslo k PDF"}
          <input name="pass" type="password" autoComplete="off" required />
        </label>
        <button>{en ? "Unlock PDF" : "Odemknout PDF"}</button>
      </form>
    );
  if (!doc) return <p role="status">{en ? "Opening PDF…" : "Otevírám PDF…"}</p>;
  const parts = query.trim()
    ? (ocr[page] || text).split(
        new RegExp(
          "(" + query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + ")",
          "gi",
        ),
      )
    : [text];
  return (
    <div className="pdfdesk">
      <header>
        <button
          aria-label={en ? "Previous page" : "Předchozí strana"}
          disabled={page <= 1}
          onClick={() => go(page - 1)}
        >
          ←
        </button>
        <input
          key={page}
          className="pdf-page"
          type="number"
          min={1}
          max={doc.numPages}
          defaultValue={page}
          aria-label={en ? "Page" : "Strana"}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
          }}
          onBlur={(e) => {
            if (e.target.validity.valid && e.target.value)
              go(e.target.valueAsNumber);
            else e.target.value = String(page);
          }}
        />{" "}
        / {doc.numPages}
        <button
          aria-label={en ? "Next page" : "Další strana"}
          disabled={page >= doc.numPages}
          onClick={() => go(page + 1)}
        >
          →
        </button>
        <button
          aria-label={en ? "Zoom out" : "Oddálit"}
          disabled={zoom <= 1}
          onClick={() => magnify(zoom - 0.25)}
        >
          −
        </button>
        <button
          title={en ? "Fit width" : "Na šířku"}
          onClick={() => magnify(1)}
        >
          {zoom * 100}%
        </button>
        <button
          aria-label={en ? "Zoom in" : "Přiblížit"}
          disabled={zoom >= 3}
          onClick={() => magnify(zoom + 0.25)}
        >
          +
        </button>
        <input
          type="search"
          aria-label={en ? "Search PDF" : "Hledat v PDF"}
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
          {scanning ? "…" : hits.length + " ×"}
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
      <PageStrip doc={doc} page={page} go={go} en={en} />
      <ScanPage
        page={page}
        doc={doc}
        en={en}
        ocr={ocr}
        save={(n, value, preserve) => store((prev) =>
          preserve && Object.hasOwn(prev, n) ? prev : { ...prev, [n]: value }
        )}
      />
      <PageNotes
        ocr={ocr}
        restore={store}
        text={ocr[page] || text}
        file={file}
        page={page}
        go={go}
        en={en}
      />
      <div className="pdf-sheet">
        <canvas
          style={{ width: zoom * 100 + "%", maxWidth: "none" }}
          ref={canvas}
          aria-label={file.name}
        />
      </div>
    </div>
  );
}
