import { SaveFinding } from "./SaveFinding";
import { useEffect, useState } from "react";
type Notes = Record<number, string>;
function fold(text: string) {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const library = new WeakMap<File, Notes>();
export function PageNotes({
  file,
  ocr,
  restore,
  text,
  page,
  go,
  en,
}: {
  file: File;
  ocr: Notes;
  restore: (value: Notes) => void;
  text: string;
  page: number;
  go: (n: number) => void;
  en: boolean;
}) {
  const [notes, set] = useState(() => library.get(file) ?? {});
  const [message, report] = useState("");
  const [busy, wait] = useState(false);
  async function local(action: "save" | "load" | "remove") {
    wait(true);
    try {
      const hash = await crypto.subtle.digest(
        "SHA-256",
        await file.arrayBuffer(),
      );
      const key =
        "pdf-notes-v1-" +
        Array.from(new Uint8Array(hash), (n) =>
          n.toString(16).padStart(2, "0"),
        ).join("");
      if (action === "remove") {
        if (
          !confirm(
            en ? "Delete local snapshot?" : "Smazat místní kopii poznámek?",
          )
        )
          return;
        localStorage.removeItem(key);
      } else if (action === "save") {
        if (
          !confirm(
            en
              ? "Store notes and OCR without encryption on this device and overwrite the previous snapshot?"
              : "Uložit poznámky a OCR bez šifrování na tomto zařízení a přepsat starší kopii?",
          )
        )
          return;
        localStorage.setItem(key, JSON.stringify({ notes, ocr, page }));
      } else {
        const raw = localStorage.getItem(key);
        if (!raw) {
          report(en ? "No saved snapshot" : "Uložená kopie nenalezena");
          return;
        }
        if (
          !confirm(
            en
              ? "Replace current notes and OCR?"
              : "Nahradit otevřené poznámky a OCR?",
          )
        )
          return;
        const saved = JSON.parse(raw);
        library.set(file, saved.notes);
        set(saved.notes);
        restore(saved.ocr);
        go(saved.page);
      }
      report(en ? "Done" : "Hotovo");
    } catch {
      report(
        en
          ? "Storage unavailable or full"
          : "Úložiště není dostupné nebo je plné",
      );
    } finally {
      wait(false);
    }
  }
  useEffect(() => {
    const sync = () => set(library.get(file) ?? {});
    window.addEventListener("astro:reader-closed", sync);
    return () => window.removeEventListener("astro:reader-closed", sync);
  }, [file]);
  const [filter, setFilter] = useState("");
  const needle = fold(filter.trim());
  const matches = Object.entries(notes).flatMap(([number, body]) => {
    const start = needle ? fold(body).indexOf(needle) : 0;
    if (start < 0 && number !== needle) return [];
    const from = Math.max(0, start - 34);
    const end = from + 118;
    return [{
      number: Number(number),
      excerpt: (from ? "…" : "") + body.slice(from, end) + (body.length > end ? "…" : ""),
    }];
  });
  const marked = Object.hasOwn(notes, page);
  function change(value?: string) {
    const next = { ...notes };
    if (value === undefined) delete next[page];
    else next[page] = value;
    library.set(file, next);
    set(next);
  }
  return (
    <details className="page-notes">
      <summary>
        {en ? "Bookmarks & notes" : "Záložky a poznámky"} ·{" "}
        {Object.keys(notes).length}
      </summary>
      <small>
        {en
          ? "Save notes, OCR and reading position manually."
          : "Poznámky, OCR a pozici ve čtení ukládej ručně."}
      </small>
      <header>
        <button disabled={busy} onClick={() => local("save")}>
          {en ? "Save locally" : "Uložit místně"}
        </button>
        <button disabled={busy} onClick={() => local("load")}>
          {en ? "Restore" : "Načíst"}
        </button>
        <button disabled={busy} onClick={() => local("remove")}>
          {en ? "Forget" : "Smazat kopii"}
        </button>
        <small role="status">{message}</small>
      </header>
      {text && (
        <details>
          <summary>{en ? "Select an excerpt" : "Vybrat úryvek"}</summary>
          <pre onMouseUp={() => report("")}>{text}</pre>
          <button
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              const quote = window.getSelection()?.toString().trim();
              if (quote && text.includes(quote))
                change((notes[page] ?? "") + "\n«" + quote + "»\n");
              else report(en ? "Select text first" : "Nejdřív označ text");
            }}
          >
            {en ? "Quote in notes" : "Citovat v poznámkách"}
          </button>
        </details>
      )}
      {(matches.length > 0 || filter) && (
        <div className="note-index">
          <label>
            {en ? "Find a note or page number" : "Hledat poznámku nebo číslo strany"}
            <input type="search" value={filter}
              onChange={(event) => setFilter(event.target.value)} />
          </label>
          <small role="status">{en ? "Results" : "Výsledky"} · {matches.length}</small>
          <div>
            {matches.map(({ number, excerpt }) => (
              <button type="button" key={number} onClick={() => go(number)}
                aria-pressed={page === number}>
                <strong>{en ? "p. " : "s. "}{number}</strong>
                <span>{excerpt || (en ? "Bookmark" : "Záložka")}</span>
              </button>
            ))}
          </div>
        </div>
      )}
      <textarea
        className="compare"
        aria-label={en ? "Page note" : "Poznámka ke straně"}
        placeholder={(en ? "Note for page " : "Poznámka ke straně ") + page}
        value={notes[page] ?? ""}
        onChange={(event) => change(event.target.value)}
      />
      {notes[page]?.trim() && (
        <SaveFinding
          tag="PDF"
          title={file.name + " · " + (en ? "p. " : "s. ") + page}
          body={notes[page].trim()}
        />
      )}
      <button
        onClick={() => {
          if (!marked) change("");
          else if (
            !notes[page] ||
            confirm(
              en
                ? "Remove bookmark and note?"
                : "Odstranit záložku i poznámku?",
            )
          )
            change();
        }}
      >
        {marked
          ? en
            ? "Remove bookmark"
            : "Odebrat záložku"
          : en
            ? "Bookmark page"
            : "Přidat záložku"}
      </button>
    </details>
  );
}
