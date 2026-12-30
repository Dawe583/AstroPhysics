import {Link} from "react-router-dom";
import { memo, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { format, isValid, parseISO } from "date-fns";
import { Bookmark, BookIcon, Pencil, Trash, X } from "@/lib/icons";
import type { Note } from "@/lib/types";
import { useI18n } from "@/lib/i18n/store";
import { dateLocaleFor } from "@/lib/utils";
import { MathText } from "@/components/ui/MathText";
import MarkdownPreview from "./MarkdownPreview";

interface NoteRecordProps {
  note: Note;
  editor?: ReactNode;
  locked: boolean;
  onEdit: (note: Note) => void;
  onPin: (id: string) => void;
  onDelete: (id: string) => void;
}

// Typing in a draft should not reformat every saved card on each keystroke.
export const NoteRecord = memo(function NoteRecord({ note, editor, locked, onEdit, onPin, onDelete }: NoteRecordProps) {
  const { t, language } = useI18n();
  const en = language === "en";
  const id = useId();
  const reader = useRef<HTMLButtonElement>(null);
  const wasReading = useRef(false);
  const [reading, setReading] = useState(false);
  const editing = Boolean(editor);
  const sat=note.tags.includes("SGP4")?note.content.split("\n").find(line=>line.startsWith(window.location.origin+"/mission-control?norad=")):undefined;
  const origin=note.tags.includes("TESS")?note.content.split("\n").find(line=>line.startsWith(window.location.origin+"/signals?")):undefined;
  const date = parseISO(note.date);
  const formatted = isValid(date) ? format(date, en ? "d MMMM yyyy" : "d. MMMM yyyy", { locale: dateLocaleFor(language) }) : note.date;

  useLayoutEffect(() => {
    // Opening a right-hand note moves it to a new line; keep the trigger in sight.
    if (wasReading.current !== reading) {
      reader.current?.scrollIntoView({ block: reading ? "center" : "nearest", inline: "nearest" });
    }
    wasReading.current = reading;
  }, [reading]);

  const readerLabel = reading
    ? (en ? "Close preview of " : "Zavřít náhled poznámky ")
    : (en ? "Read note " : "Číst poznámku ");

  return (
    <article className="research-note" aria-labelledby={id} data-expanded={editing || reading}>
      <div className="note-stamp">
        <time dateTime={note.date}>{formatted}</time>
        <button type="button" className="note-pin" aria-pressed={note.pinned}
          title={t("Připnout/Odepnout")}
          aria-label={note.pinned ? t("Odepnout poznámku {title}", { title: note.title }) : t("Připnout poznámku {title}", { title: note.title })}
          onClick={() => onPin(note.id)}>
          <Bookmark size={18} weight={note.pinned ? "fill" : "regular"} aria-hidden="true" />
        </button>
      </div>
      <h3 id={id}>{note.title}</h3>
      {editor || (
        <>
          <div className="note-actions">
            {sat&&<Link className="nm-btn" to={sat.slice(window.location.origin.length)}>Mission Control ↗</Link>}
            {origin&&<Link className="nm-btn" to={origin.slice(window.location.origin.length)}>{en?"Return to TESS":"Zpět k TESS"} ↗</Link>}
            <button ref={reader} type="button" className="nm-btn" aria-expanded={reading}
              aria-label={readerLabel + note.title} aria-controls={id + "-body"}
              onClick={() => setReading(!reading)}>
              {reading ? <X size={17} aria-hidden="true" /> : <BookIcon size={17} aria-hidden="true" />}
              {reading ? (en ? "Close" : "Zavřít") : (en ? "Read" : "Číst")}
            </button>
            <button id={"note-edit-" + note.id} type="button" className="nm-btn" disabled={locked}
              aria-label={t("Upravit poznámku {title}", { title: note.title })} onClick={() => onEdit(note)}>
              <Pencil size={16} aria-hidden="true" /> {en ? "Edit" : "Upravit"}
            </button>
            <button type="button" className="nm-btn" aria-label={t("Smazat poznámku {title}", { title: note.title })}
              onClick={() => { if (window.confirm(t("Smazat poznámku?"))) onDelete(note.id); }}>
              <Trash size={17} aria-hidden="true" />
            </button>
          </div>
          <div id={id + "-body"} className="notebook-prose">
            {reading ? <MarkdownPreview source={note.content} /> : <MathText text={note.content} />}
          </div>
        </>
      )}
      {note.tags.length > 0 && (
        <div className="record-links">
          {note.tags.map((tag, index) => <span key={index}>#{tag}</span>)}
        </div>
      )}
    </article>
  );
});
