import { CheckCircle } from "@/lib/icons";
import "@/styles/study-scales.css";

interface Entry {
  title: string;
  detail: string;
  status?: string;
  done?: boolean;
}

interface Props {
  name: "method" | "phase";
  label: string;
  entries: Entry[];
  selected: number;
  onSelect: (index: number) => void;
}

// Navigation only: changes to an experiment or a milestone require a
// separate deliberate action inside the selected panel.
export function ScaleIndex({ name, label, entries, selected, onSelect }: Props) {
  function go(index: number) {
    onSelect(index);
    document.getElementById(name + "-tab-" + index)?.focus();
  }

  return (
    <div className="scale-index" data-kind={name} role="tablist" aria-label={label}>
      {entries.map((item, index) => (
        <button type="button" key={index} role="tab" id={name + "-tab-" + index}
          aria-controls={name + "-panel-" + index} aria-selected={selected === index}
          tabIndex={selected === index ? 0 : -1}
          onClick={() => onSelect(index)}
          onKeyDown={event => {
            if (event.altKey || event.ctrlKey || event.metaKey) return;
            const size = entries.length;
            switch (event.key) {
              case "Home": go(0); break;
              case "End": go(size - 1); break;
              case "ArrowLeft": go((index + size - 1) % size); break;
              case "ArrowRight": go((index + 1) % size); break;
              default: return;
            }
            event.preventDefault();
          }}
        >
          <span className="scale-position">
            {String(index + 1).padStart(2, "0")}
            {item.done && <CheckCircle size={16} weight="fill" aria-hidden="true" />}
            {item.status && <span>{item.status}</span>}
          </span>
          <strong>{item.title}</strong>
          <span className="scale-detail">{item.detail}</span>
        </button>
      ))}
    </div>
  );
}
