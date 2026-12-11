import { useEffect, useState } from "react";
import type { Transition, Variants, TargetAndTransition } from "framer-motion";

export const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const easeSmooth: [number, number, number, number] = easeOutExpo; // mirror of --ease-out-expo, tokens.css

export const transitionSmooth: Transition = { duration: 0.3, ease: easeSmooth };

/** Hover feedback: subtle, fast. Touch targets skip via useCanHover. */
export const transitionHover: Transition = { duration: 0.15, ease: easeOutExpo };

/** Open/close of overlays (palette, sheet, modal). */
export const transitionOpen: Transition = { duration: 0.2, ease: easeOutExpo };

/** Short fade for appear/disappear helpers. */
export const fade200: Transition = { duration: 0.2, ease: easeOutExpo };

/** Shared entrance timing for dialogs and sheets. */
export const modalEnter: Transition = { duration: 0.24, ease: easeOutExpo };

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: easeOutExpo, delay: 0.06 * i },
  }),
};

export const staggerChildren: Transition = { staggerChildren: 0.06, delayChildren: 0.05 };

export const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045, delayChildren: 0.04 } },
};

export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: 0.32, ease: easeOutExpo } },
};

export const springTap: Transition = { type: "spring", stiffness: 420, damping: 30, mass: 0.9 };

/** Parent stagger variant. Use via `variants={useStagger()}`. */
export function useStagger(): Variants {
  return { hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.04 } } };
}

/** True only on pointer:fine hover-capable devices; gates hover-heavy effects on touch. */
export function useCanHover(): boolean {
  const [canHover, setCanHover] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  });
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
    const onChange = () => setCanHover(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);
  return canHover;
}

/** Dock opener morph: spring open/close of the center FAB. */
export const dockMorph: Transition = { type: "spring", stiffness: 380, damping: 30, mass: 0.8 };
export const dockMorphClosed: TargetAndTransition = { rotate: 0, scale: 1 };
export const dockMorphOpen: TargetAndTransition = { rotate: 90, scale: 0.92 };

/** Segmented pill / active-tab morph between sibling controls. */
export const springPill: Transition = { type: "spring", stiffness: 420, damping: 34 };

/** Checkmark draw: 60fps-quoted spring (duration 0.19 s, bounce 0.15). */
export const springCheck: Transition = { type: "spring", duration: 0.19, bounce: 0.15 };

/** Sequential check stagger: 130 ms initial delay + 100 ms per item (60fps-quoted). */
export const checkStagger: Transition = { staggerChildren: 0.1, delayChildren: 0.13 };

/** Sheet/modal enter: 320 ms decelerating curve (60fps-derived proposal). */
export const sheetEnter: Transition = { duration: 0.32, ease: [0.32, 0.72, 0, 1] };