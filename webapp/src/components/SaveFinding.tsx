import { useDashboard } from "@/store";
import { useI18n } from "@/lib/i18n/store";
import { Bookmark, Check } from "lucide-react";
import { Link } from "react-router-dom";
import "./finding.css";
export function SaveFinding({
  title,
  body,
  tag,
}: {
  title: string;
  body: string;
  tag: string;
}) {
  const en = useI18n((s) => s.language === "en");
  const saved = useDashboard((s) =>
    s.notes.some((n) => n.title === title && n.content === body),
  );
  const add = useDashboard((s) => s.addNote);
  return saved ? (
    <Link
      className="save-finding"
      to="/research"
      onClick={(e) => e.currentTarget.closest("dialog")?.close()}
    >
      <Check size={16} />
      {en ? "In notes" : "V poznámkách"}
    </Link>
  ) : (
    <button
      className="save-finding"
      type="button"
      aria-label={
        (en ? "Save to research notes · " : "Do výzkumných poznámek · ") + title
      }
      onClick={() => {
        if (
          tag === "PDF" &&
          !window.confirm(
            en
              ? "Copy the file name, page number and this note into the research notebook? It can be exported or synced separately from the private archive."
              : "Zkopírovat název PDF, číslo stránky a tuto poznámku do zápisníku? Může být součástí exportu a synchronizace i po zamknutí archivu.",
          )
        )
          return;
        add({
          id: crypto.randomUUID(),
          title,
          content: body,
          date: new Date().toISOString(),
          tags: [tag],
          pinned: false,
        });
      }}
    >
      <Bookmark size={16} />
      {en ? "Save note" : "Do poznámek"}
    </button>
  );
}
