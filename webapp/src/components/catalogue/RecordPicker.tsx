import { ArrowDown, ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";
import "@/styles/source-ledgers.css";

interface RecordPickerProps {
  kind: "planet" | "event";
  rows: readonly { id: string }[];
  value: string;
  onSelect: (id: string) => void;
}

export function recordRowId(kind: RecordPickerProps["kind"], id: string) {
  return `${kind}-row-${id.replaceAll(" ", "-")}`;
}

/** Activating a row is an explicit jump to its reader; stepping inside it keeps focus in place. */
export function focusRecord(id: string) {
  const panel = document.getElementById(id);
  panel?.focus({ preventScroll: true });
  panel?.scrollIntoView?.({ block: "start", behavior: "instant" });
}

export function RecordPicker({ kind, rows, value, onSelect }: RecordPickerProps) {
  const { t, language } = useI18n();
  const en = language === "en";
  const index = rows.findIndex(row => row.id === value);
  const planet = kind === "planet";
  const label = planet ? t("Planeta k interpretaci") : en ? "Selected event" : "Vybraná událost";
  const previous = planet ? (en ? "Previous planet" : "Předchozí planeta") : (en ? "Previous event" : "Předchozí událost");
  const next = planet ? (en ? "Next planet" : "Další planeta") : (en ? "Next event" : "Další událost");

  return (
    <div className="record-picker">
      <label htmlFor={kind + "-select"}>{label}</label>
      <span className="record-counter">{index + 1} / {rows.length}</span>
      <div className="record-controls">
        <button type="button" aria-label={previous} disabled={index <= 0} onClick={() => onSelect(rows[index - 1].id)}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <select id={kind + "-select"} value={value} onChange={event => onSelect(event.target.value)}>
          {rows.map(row => <option key={row.id} value={row.id}>{row.id}</option>)}
        </select>
        <button type="button" aria-label={next} disabled={index === rows.length - 1} onClick={() => onSelect(rows[index + 1].id)}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>
      <a href={"#" + recordRowId(kind, value)} className="record-return">
        {en ? "View row" : "Zobrazit řádek"} <ArrowDown size={16} aria-hidden="true" />
      </a>
    </div>
  );
}
