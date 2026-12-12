import { useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n } from "@/lib/i18n/store";

/** Keep the object name in view as a reader compares the trailing columns. */
export function CatalogueTable({ label, context, children }: { label: string; context?: ReactNode; children: ReactNode }) {
  const view = useRef<HTMLDivElement>(null);
  const name = useId();
  const en = useI18n(s => s.language === "en");
  const [edges, setEdges] = useState({ back: false, forward: false });
  useLayoutEffect(() => {
    const node = view.current;
    const table = node?.querySelector("table");
    if (!node || !table) return;
    const refresh = () => {
      const back = node.scrollLeft > 1;
      const forward = node.scrollWidth - node.clientWidth - node.scrollLeft > 1;
      setEdges(old => old.back === back && old.forward === forward ? old : { back, forward });
    };
    const measure = () => {
      node.style.setProperty("--identifier-width", (table.querySelector("th")?.clientWidth ?? 0) + "px");
      refresh();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(node);
    resize.observe(table);
    node.addEventListener("scroll", refresh, { passive: true });
    measure();
    return () => {
      resize.disconnect();
      node.removeEventListener("scroll", refresh);
    };
  }, [label]);
  const move = (sign: number) => {
    const node = view.current;
    if (!node) return;
    const idWidth = node.querySelector("th")?.clientWidth ?? 0;
    node.scrollBy({ left: sign * Math.max(70, (node.clientWidth - idWidth) * .8), behavior: "instant" });
  };
  return (
    <div className="catalogue-frame">
      <div className="catalogue-caption">
        {context}
        {(edges.back || edges.forward) && (
          <div className="catalogue-arrows">
            <span>{en ? "Browse columns" : "Posun mezi sloupci"}</span>
            <button type="button" aria-label={en ? "Previous columns" : "Předchozí sloupce"} aria-controls={name}
              disabled={!edges.back} onClick={() => move(-1)}><ChevronLeft size={18} aria-hidden="true" /></button>
            <button type="button" aria-label={en ? "Next columns" : "Další sloupce"} aria-controls={name}
              disabled={!edges.forward} onClick={() => move(1)}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        )}
      </div>
      <div ref={view} id={name} className="ap-table-scroll" tabIndex={0} role="region" aria-label={label}>{children}</div>
    </div>
  );
}
