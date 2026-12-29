import { useId, useLayoutEffect, useRef } from "react";

/** A single continuous edge for both the blur mask and the polished rim.
 * Size it against the actual bar so it still fits in landscape with safe insets. */
export function DockGlass() {
  const edge = useId();
  const plate = useRef<HTMLDivElement>(null);
  const rim = useRef<SVGPathElement>(null);

  useLayoutEffect(() => {
    const element = plate.current;
    if (!element || !window.ResizeObserver) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width: w, height: h } = entry.contentRect;
      if (!w || !h) return;
      const x = w / 2;
      const r = Math.min(37, Math.max(29, w * 0.095));
      const d = 48;
      const c = Math.min(35, h / 2);
      const outline = [
        `M${c} 1 H${x - r - 18}`,
        `C${x - r + 10} 1 ${x - r - 12} ${d} ${x} ${d}`,
        `S${x + r - 10} 1 ${x + r + 18} 1`,
        `H${w - c} Q${w - 1} 1 ${w - 1} ${c}`,
        `V${h - c} Q${w - 1} ${h - 1} ${w - c} ${h - 1}`,
        `H${c} Q1 ${h - 1} 1 ${h - c} V${c} Q1 1 ${c} 1Z`,
      ].join(" ");
      element.style.setProperty("--contour", `path("${outline}")`);
      rim.current?.setAttribute("d", outline);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={plate} className="dock-glass" aria-hidden="true">
      <svg width="100%" height="100%" fill="none">
        <defs>
          <linearGradient id={edge} x1="0" x2="0.15" y1="0" y2="1">
            <stop stopColor="white" stopOpacity=".75" />
            <stop offset=".35" stopColor="currentColor" stopOpacity=".4" />
            <stop offset=".82" stopColor="currentColor" stopOpacity=".18" />
            <stop offset="1" stopColor="white" stopOpacity=".46" />
          </linearGradient>
        </defs>
        <path ref={rim} stroke={`url(#${edge})`} strokeWidth="1.15" />
      </svg>
    </div>
  );
}
