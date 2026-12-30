import { useState } from "react";
type Notes = Record<number, string>;
const library = new WeakMap<File, Notes>();
export function PageNotes({
  file,
  page,
  go,
  en,
}: {
  file: File;
  page: number;
  go: (n: number) => void;
  en: boolean;
}) {
  const [notes, set] = useState(() => library.get(file) ?? {});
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
        {en ? "For this open file only" : "Pouze pro tento otevřený soubor"}
      </small>
      <header>
        {Object.keys(notes).map((n) => (
          <button
            key={n}
            title={notes[+n]}
            onClick={() => go(+n)}
            aria-pressed={page === +n}
          >
            {n}
          </button>
        ))}
      </header>
      <textarea
        className="compare"
        aria-label={en ? "Page note" : "Poznámka ke straně"}
        placeholder={(en ? "Note for page " : "Poznámka ke straně ") + page}
        value={notes[page] ?? ""}
        onChange={(event) => change(event.target.value)}
      />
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
