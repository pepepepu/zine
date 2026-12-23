import type { Variants } from "framer-motion";

export const pageVariants: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1, transition: { duration: 0.2, ease: "easeOut" } },
  exit: {
    opacity: 0,
    pointerEvents: "none",
    transition: { duration: 0.2, ease: "easeIn" },
  },
};
