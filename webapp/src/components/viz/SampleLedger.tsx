import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { TableProperties } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";

interface Props {
  count: number;
  index: number;
  label: string;
  children: () => ReactNode;
}

/** Build the full numerical alternative only on request, and keep the selected row in view. */
export function SampleLedger({ count, index, label, children }: Props) {
  const title = useI18n(s => s.language === "en" ? "Sample table" : "Tabulka vzorků");
  const [expanded, setExpanded] = useState(false);
  const scrollport = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const box = scrollport.current;
    const row = box?.querySelector<HTMLElement>("tr[aria-current]");
    if (!box || !row) return;
    // Follow the cursor inside this locally scrolling table; never jump the page.
    const offset = row.getBoundingClientRect().top - box.getBoundingClientRect().top;
    const header = box.querySelector("thead")?.clientHeight ?? 0;
    if (offset < header || offset + row.clientHeight > box.clientHeight) {
      box.scrollTop += offset - (box.clientHeight - row.clientHeight) / 2;
    }
  }, [expanded, index, count]);
  return (
    <details onToggle={event => setExpanded(event.currentTarget.open)}>
      <summary><TableProperties size={16} aria-hidden="true" />{title} · {count}</summary>
      {expanded && <div className="trace-table" data-local-scroll ref={scrollport} tabIndex={0} role="region" aria-label={title}>
        <table aria-label={label + " · " + title}>{children()}</table>
      </div>}
    </details>
  );
}
