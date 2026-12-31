import { lazy, Suspense, useState, useRef, useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  BookOpen,
  ArrowUpRight, ArrowDownRight, Orbit,
  Calculator,
  Activity,
  NotebookPen,
  Columns2,
} from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import { useDashboard } from "@/store";
import { Equation } from "@/components/workbench/Equation";
import { DataCenter } from "@/components/workbench/DataCenter";
import "@/styles/workspace.css";
const OpticalLab = lazy(() => import("@/components/workbench/OpticalLab"));
const PDF = lazy(() => import("@/components/PdfDesk"));
const Fits = lazy(() =>
  import("@/components/lab/Fits").then((m) => ({ default: m.Fits })),
);
const Trend = lazy(() =>
  import("@/components/lab/Trend").then((m) => ({ default: m.Trend })),
);
// In-memory only. Navigating away need not persist private document excerpts to disk.
let draft: { title: string; body: string; id: string | null } | undefined;
export default function Workspace() {
  const en = useI18n((s) => s.language === "en");
  const [params, update] = useSearchParams();
  const tools = [
    ["calculate", "Výpočty", "Equations", Calculator],
    ["data", "Datové centrum", "Data center", Activity],
    ["analysis", "CSV / FITS", "CSV / FITS", Columns2],
    ["optics", "Vesmír", "Universe", Orbit],
  ] as const;
  const tool =
    tools.find((t) => t[0] === params.get("tool"))?.[0] ?? "calculate";
  const [visited, keep] = useState<string[]>([tool]);
  const [width, resize] = useState(54);
  const [file, open] = useState<File>();
  const [version, reset] = useState(0);
  const [title, name] = useState(draft?.title ?? ""),
    [body, write] = useState(draft?.body ?? "");
  const [status, report] = useState(
    draft ? (en ? "Draft restored" : "Obnovený koncept") : "",
  );
  const [mobile, view] = useState("tools");
  const [page, go] = useState(1);
  const noteId = useRef<string | null>(draft?.id ?? null);
  const store = useDashboard();
  const dirty = useRef(!!draft);
  useEffect(() => {
    draft = dirty.current ? { title, body, id: noteId.current } : undefined;
  }, [title, body, status]);
  useEffect(() => {
    const guard = (event: BeforeUnloadEvent) => {
      if (dirty.current) {
        event.preventDefault();
        event.returnValue = true;
      }
    };
    window.addEventListener("beforeunload", guard);
    return () => window.removeEventListener("beforeunload", guard);
  }, []);
  useEffect(() => {
    keep((list) => (list.includes(tool) ? list : [...list, tool]));
  }, [tool]);
  function edit() {
    dirty.current = true;
    report(en ? "Unsaved" : "Neuloženo");
  }
  function append(text: string) {
    edit();
    write((prev) => prev + (prev ? "\n\n" : "") + text);
    report(en ? "Added to draft" : "Přidáno do konceptu");
  }
  function save() {
    const item = { title: title.trim(), content: body.trim() };
    if (noteId.current && store.notes.some((n) => n.id === noteId.current))
      store.updateNote(noteId.current, item);
    else {
      const id = crypto.randomUUID();
      store.addNote({
        ...item,
        id,
        date: new Date().toISOString(),
        tags: ["Workspace"],
        pinned: false,
      });
      noteId.current = id;
    }
    dirty.current = false;
    draft = undefined;
    report(en ? "Saved to notebook" : "Uloženo v zápisníku");
  }
  function replace() {
    return (
      !dirty.current ||
      confirm(en ? "Discard unsaved changes?" : "Zahodit neuložené změny?")
    );
  }
  return (
    <div className="workbench" data-mobile={mobile}>
      <header>
        <div>
          <small>ASTROPHYSICS / LAB</small>
          <h1>{en ? "Research workspace" : "Výzkumná plocha"}</h1>
        </div>
        <div className="work-actions">
          <Link to="/research">{en ? "Notebook" : "Zápisník"} <ArrowUpRight size={16} aria-hidden="true" /></Link>
          <Link to="/archive">{en ? "Archive" : "Archiv"} <ArrowUpRight size={16} aria-hidden="true" /></Link>
        </div>
      </header>
      <nav className="work-actions work-mobile">
        {[
          ["pdf", "PDF", "PDF"],
          ["tools", "Nástroje", "Tools"],
          ["note", "Zápis", "Draft"],
        ].map(([key, cs, eng]) => (
          <button
            key={key}
            aria-pressed={mobile === key}
            onClick={() => view(key)}
          >
            {en ? eng : cs}
          </button>
        ))}
      </nav>
      <div
        className="work-columns"
        style={{
          gridTemplateColumns:
            "minmax(0," + width + "fr) minmax(0," + (100 - width) + "fr)",
        }}
      >
        <section className="work-card work-pdf">
          <h2>
            <BookOpen size={19} />{" "}
            {file?.name ?? (en ? "Source document" : "Zdrojový dokument")}
          </h2>
          <div className="work-actions">
            <label className="work-upload">
              {en ? "Open PDF" : "Otevřít PDF"}
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(event) => {
                  const f = event.target.files?.[0];
                  if (f) {
                    open(f);
                    go(1);
                    reset((v) => v + 1);
                  }
                  event.target.value = "";
                }}
              />
            </label>
            {file && (
              <button
                onClick={() =>
                  append(file.name + " · " + (en ? "p. " : "s. ") + page)
                }
              >
                {en ? "Cite page" : "Citovat stranu"} {page} <ArrowDownRight size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          {file ? (
            <div className="papers">
              <Suspense fallback="…">
                <PDF key={version} file={file} en={en} onPage={go} />
              </Suspense>
            </div>
          ) : (
            <div className="work-empty">
              <strong>
                {en
                  ? "Read and calculate side by side"
                  : "Čti a počítej vedle sebe"}
              </strong>
              <p>
                {en
                  ? "Open a local report to read, scan or cite pages. The PDF stays on this device."
                  : "Otevři místní report, rozpoznej text nebo cituj stránku. PDF zůstává na tomto zařízení."}
              </p>
            </div>
          )}
          <label className="work-width">
            {en ? "Panel width" : "Šířka panelu"} · {width}%
            <input
              type="range"
              min="38"
              max="65"
              value={width}
              onChange={(e) => resize(+e.target.value)}
            />
          </label>
        </section>
        <div className="work-stack">
          <section className="work-card work-tools">
            <nav className="work-actions">
              {tools.map(([key, cs, eng, Icon]) => (
                <button
                  key={key}
                  aria-pressed={tool === key}
                  onClick={() =>
                    update(
                      { tool: key },
                      { replace: true, preventScrollReset: true },
                    )
                  }
                >
                  <Icon size={16} />
                  {en ? eng : cs}
                </button>
              ))}
            </nav>
            {tool === "optics" && <Suspense fallback="…"><OpticalLab en={en} append={append} /></Suspense>}
            <div hidden={tool !== "calculate"}>
              <Equation en={en} append={append} />
            </div>
            <div hidden={tool !== "data"}>
              {visited.includes("data") && (
                <DataCenter en={en} append={append} />
              )}
            </div>
            <div hidden={tool !== "analysis"}>
              {visited.includes("analysis") && (
                <Suspense fallback="…">
                  <Trend en={en} />
                  <Fits en={en} />
                </Suspense>
              )}
            </div>
          </section>
          <section className="work-card work-note">
            <h2>
              <NotebookPen size={19} />
              {en ? "Research note" : "Výzkumná poznámka"}
            </h2>
            <select
              aria-label={en ? "Open draft" : "Otevřít zápis"}
              value={noteId.current ?? ""}
              onChange={(e) => {
                if (!replace()) return;
                const n = store.notes.find((n) => n.id === e.target.value);
                noteId.current = n?.id ?? null;
                name(n?.title ?? "");
                write(n?.content ?? "");
                dirty.current = false;
                draft = undefined;
                report("");
              }}
            >
              <option value="">{en ? "New note" : "Nová poznámka"}</option>
              {store.notes
                .filter((n) => n.tags.includes("Workspace"))
                .map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.title}
                  </option>
                ))}
            </select>
            <input
              placeholder={en ? "Title" : "Název"}
              value={title}
              onChange={(e) => {
                edit();
                name(e.target.value);
              }}
            />
            <textarea
              rows={7}
              placeholder={
                en
                  ? "Observations, calculations and questions…"
                  : "Pozorování, výpočty a otázky…"
              }
              value={body}
              onChange={(e) => {
                edit();
                write(e.target.value);
              }}
            />
            <small>
              {en
                ? "Save before leaving. Notebook entries can be exported or synced."
                : "Před odchodem zápis ulož. Poznámky lze exportovat i synchronizovat."}
            </small>
            <div className="work-actions">
              <button disabled={!title.trim() || !body.trim()} onClick={save}>
                {en ? "Save" : "Uložit"}
              </button>
              <span role="status">{status}</span>
            </div>
          </section>
        </div>
      </div>
      <button
        className="work-mobile"
        onClick={() => {
          view("note");
          window.scrollTo(0, 0);
        }}
      >
        {en ? "Draft" : "Zápis"} · {body.length}
      </button>
    </div>
  );
}
