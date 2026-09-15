import { useMemo } from "react";
import { useReducedMotion, type Transition, type Variants } from "framer-motion";

/* ============================================================
   MOTION — striktni presety (kap. 5.1). JEDINY ZDROJ PRAVDY.
   - Easing: pouze easeOutExpo [0.16, 1, 0.3, 1]
   - Delky: pouze 150 / 200 / 300 ms (+ fadeUp 280 ms, reduced fade 100 ms)
   - Jen transform + opacity (zadny layout: zadne width/height/top/left)
   - will-change: jen behem animace (trida .animating v index.css)
   - Hover: jen @media (hover: hover) — hook useCanHover()
   - Stagger: jen >= 1024 px — hook useStagger()
   - Reduced-motion: fade 100 ms, zadne springs/staggery
   ============================================================ */

/** Jediny povoleny easing. */
export const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];

/** Povolene delky (s). */
export const DUR_150 = 0.15;
export const DUR_200 = 0.2;
export const DUR_280 = 0.28;
export const DUR_300 = 0.3;
export const DUR_REDUCED = 0.1;

/** Zakladni fades — transform + opacity only. */
export const fade150: Transition = { duration: DUR_150, ease: easeOutExpo };
export const fade200: Transition = { duration: DUR_200, ease: easeOutExpo };
export const fade300: Transition = { duration: DUR_300, ease: easeOutExpo };
/** Reduced-motion: cisty fade 100 ms. */
export const reducedFade: Transition = { duration: DUR_REDUCED, ease: easeOutExpo };

/** Vstupni fadeUp: y 12 px, 280 ms, easeOutExpo (custom = index, delay cap 0.2 s). */
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: DUR_280,
      ease: easeOutExpo,
      delay: Math.min(Math.max(0, i), 4) * 0.05,
    },
  }),
};

/** Tap: spring 420 / 30. */
export const springTap: Transition = { type: "spring", stiffness: 420, damping: 30 };

/** Sheet (spodni panel / modal): spring 380 / 32. */
export const sheetSpring: Transition = { type: "spring", stiffness: 380, damping: 32 };

/** Stredovy otvirac docku: mrizka -> X, rotace 90deg + scale, 200 ms. */
export const dockMorph: Transition = { duration: DUR_200, ease: easeOutExpo };
export const dockMorphOpen = { rotate: 90, scale: 1.05 };
export const dockMorphClosed = { rotate: 0, scale: 1 };

/** Stagger — POUZE pres useStagger() (>= 1024 px, bez reduced-motion). */
export const listVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};
/** Bez staggeru: mobil / tablet / reduced-motion. */
export const listVariantsPlain: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0 } },
};
export const itemVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { duration: DUR_300, ease: easeOutExpo } },
};

/* ---------- Guard hooky ---------- */

/** True jen na zarizenich se skutecnym hoverem. */
export function useCanHover(): boolean {
  return useMemo(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover)").matches,
    []
  );
}

/** True jen na sirokych viewporte (>= 1024 px) — jedine kde smi stagger. */
function useWideViewport(): boolean {
  return useMemo(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(min-width: 1024px)").matches,
    []
  );
}

/**
 * Vrati stagger varianty: plny stagger jen >= 1024 px a bez reduced-motion,
 * jinak okamzite zobrazeni (zadny kaskadovy delay na mobilu).
 */
export function useStagger(): Variants {
  const reduce = useReducedMotion();
  const wide = useWideViewport();
  return reduce || !wide ? listVariantsPlain : listVariants;
}

/** Vrati fade prechod respektujici reduced-motion (fade 100 ms). */
export function useFade(base: Transition = fade200): Transition {
  const reduce = useReducedMotion();
  return reduce ? reducedFade : base;
}

/** Vrati sheet prechod respektujici reduced-motion (fade 100 ms misto springu). */
export function useSheetTransition(): Transition {
  const reduce = useReducedMotion();
  return reduce ? reducedFade : sheetSpring;
}

/* ---------- Zpetna kompatibilita (uzamcene na presety) ---------- */
/** @deprecated Pouzij fade300. Drzeno kvuli stavajicim importum. */
export const transitionSmooth: Transition = fade300;
/** @deprecated Pouzij useStagger(). Drzeno kvuli stavajicim importum. */
export const staggerChildren: Transition = { staggerChildren: 0.05 };

/* ---------- Sdilene aliasy (uzamcene na presety vyse) ---------- */
/** Hover mikro-interakce: 150 ms easeOutExpo. */
export const transitionHover: Transition = fade150;
/** Otevirani overlayu (backdrop/pill): 200 ms easeOutExpo. */
export const transitionOpen: Transition = fade200;
/** Vstup modalniho panelu: sheet spring 380 / 32. */
export const modalEnter: Transition = sheetSpring;

