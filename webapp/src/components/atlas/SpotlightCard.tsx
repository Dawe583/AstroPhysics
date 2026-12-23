import { useRef, type PointerEvent, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

export function SpotlightCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const onMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const node = ref.current;
    if (!node) return;
    const box = node.getBoundingClientRect();
    node.style.setProperty("--spot-x", `${event.clientX - box.left}px`);
    node.style.setProperty("--spot-y", `${event.clientY - box.top}px`);
  };

  return (
    <div ref={ref} className={`atlas-spotlight ${className}`.trim()} onPointerMove={onMove}>
      {children}
    </div>
  );
}
