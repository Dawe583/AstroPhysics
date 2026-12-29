import { useRef, useState, type PointerEvent } from "react";

type DockPointer = PointerEvent<HTMLElement>;

function hit({ clientX, clientY, currentTarget }: DockPointer) {
  const button = document
    .elementFromPoint(clientX, clientY)
    ?.closest<HTMLElement>("[data-dock-to]");
  return button?.parentElement === currentTarget ? button : null;
}

/** One horizontal touch gesture. Native links still handle taps, Enter and
 * navigation. Never turn scrolling, pinching or a release outside into a visit. */
export function useDockSlide() {
  const start = useRef<{
    id: number;
    x: number;
    y: number;
    sliding: boolean;
  } | null>(null);
  const [preview, show] = useState<string>();
  function reset() {
    start.current = null;
    show(undefined);
  }
  function onPointerDown(e: DockPointer) {
    if (e.pointerType === "mouse" || !e.isPrimary || e.button !== 0) {
      reset();
      return;
    }
    start.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      sliding: false,
    };
  }
  function onPointerMove(e: DockPointer) {
    const gesture = start.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    if (!gesture.sliding) {
      const dx = Math.abs(e.clientX - gesture.x);
      const dy = Math.abs(e.clientY - gesture.y);
      if (dy > dx && dy > 9) return reset();
      if (dx < 12) return;
      // Capture on the nav so the browser's subsequent click cannot also
      // activate the link where this gesture started.
      e.currentTarget.setPointerCapture(e.pointerId);
      gesture.sliding = true;
    }
    show(hit(e)?.dataset.dockTo);
  }
  function onPointerUp(e: DockPointer) {
    const gesture = start.current;
    if (!gesture || gesture.id !== e.pointerId) return;
    reset();
    if (gesture.sliding) hit(e)?.click();
  }
  return {
    preview,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: reset,
    },
  };
}
