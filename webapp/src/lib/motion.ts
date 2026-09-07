import type { Transition, Variants } from "framer-motion";

export const easeOutExpo: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const easeSmooth: [number, number, number, number] = [0.32, 0.72, 0, 1];

export const transitionSmooth: Transition = { duration: 0.45, ease: easeSmooth };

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
