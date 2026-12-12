import { useLayoutEffect, useRef, type ReactNode } from "react";

/** Keep a deep-linked panel's tab visible without moving the entire document. */
export function InstrumentTabs({ label, active, children }: { label: string; active: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const strip = ref.current;
    const item = strip?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!strip || !item) return;
    const updateEdges = () => {
      const rail = strip.parentElement;
      if (!rail) return;
      rail.toggleAttribute("data-before", strip.scrollLeft > 2);
      rail.toggleAttribute("data-after", strip.scrollWidth - strip.scrollLeft - strip.clientWidth > 2);
    };
    const reveal = () => {
      const area = strip.getBoundingClientRect();
      const bounds = item.getBoundingClientRect();
      const edge = 26;
      if (bounds.left < area.left + edge) strip.scrollLeft -= area.left - bounds.left + edge;
      else if (bounds.right > area.right - edge) strip.scrollLeft += bounds.right - area.right + edge;
      updateEdges();
    };
    reveal();
    const observer = new ResizeObserver(reveal);
    observer.observe(strip);
    for (const tab of strip.children) observer.observe(tab);
    strip.addEventListener("scroll", updateEdges, { passive: true });
    return () => {
      observer.disconnect();
      strip.removeEventListener("scroll", updateEdges);
    };
  }, [active, label]);
  return (
    <div className="instrument-rail">
      <div ref={ref} className="instrument-tabs" role="tablist" aria-label={label}>{children}</div>
    </div>
  );
}
