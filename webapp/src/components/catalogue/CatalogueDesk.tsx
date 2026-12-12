import { useId, useState, type ReactNode } from "react";
import { ListChecks, MagnifyingGlass, Plus, SquaresFour } from "@/lib/icons";
import { NeuInput } from "@/components/ui";
import { useI18n } from "@/lib/i18n/store";
import "@/styles/catalogue-desk.css";

interface Props {
  query: string;
  onQuery: (query: string) => void;
  searchLabel: string;
  placeholder: string;
  sort?: ReactNode;
  filters: ReactNode;
  filtered: boolean;
  onReset: () => void;
  total: number;
  shown: number;
  addLabel: string;
  editor: (close: () => void) => ReactNode;
  children: ReactNode;
}

/** View and filter controls are local. Only a submitted editor writes to the dashboard. */
export function CatalogueDesk({
  query, onQuery, searchLabel, placeholder, sort, filters, filtered, onReset, total, shown,
  addLabel, editor, children,
}: Props) {
  const language = useI18n(s => s.language);
  const en = language === "en";
  const [list, setList] = useState(false);
  const [open, setOpen] = useState(false);
  const triggerId = useId();
  const searchId = useId();
  const panelId = useId();

  function close() {
    setOpen(false);
    document.getElementById(triggerId)?.focus();
  }

  return (
    <div className="catalogue" data-view={list ? "list" : "cards"}>
      <div className="catalogue-tools">
        <NeuInput id={searchId} value={query} onChange={onQuery} ariaLabel={searchLabel}
          placeholder={placeholder} icon={MagnifyingGlass} />
        {sort}
        <button id={triggerId} type="button" className="nm-btn nm-btn-primary catalogue-add"
          aria-expanded={open} aria-controls={panelId} onClick={() => setOpen(!open)}>
          <Plus size={18} aria-hidden="true" />{addLabel}
        </button>
      </div>
      <div id={panelId} hidden={!open} onKeyDown={event => {
        if (event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.stopPropagation();
          close();
        }
      }}>
        {open && editor(close)}
      </div>
      {filters}
      <div className="catalogue-line">
        <p role="status" aria-atomic="true">
          {en ? "Results" : "Výsledky"} <span>{shown} / {total}</span>
        </p>
        {filtered && (
          <button type="button" className="catalogue-clear" onClick={() => {
            onReset();
            document.getElementById(searchId)?.focus();
          }}>{en ? "Clear filters" : "Zrušit filtry"}</button>
        )}
        <div className="catalogue-view" role="group" aria-label={en ? "Layout" : "Zobrazení"}>
          <button type="button" aria-pressed={!list} onClick={() => setList(false)}>
            <SquaresFour size={16} aria-hidden="true" />{en ? "Cards" : "Karty"}
          </button>
          <button type="button" aria-pressed={list} onClick={() => setList(true)}>
            <ListChecks size={16} aria-hidden="true" />{en ? "List" : "Seznam"}
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}
