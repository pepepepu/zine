import type { ReactNode } from "react";
import InkIcon from "./InkIcon";

interface CtaButtonProps {
  children: ReactNode;
  onClick: () => void;
}

export default function CtaButton({ children, onClick }: CtaButtonProps) {
  return (
    <button type="button" className="cta" onClick={onClick}>
      <span className="cta__text">{children}</span>
      <span className="cta__arrow">
        <InkIcon name="arrow" />
      </span>
      <svg
        className="cta__stroke"
        viewBox="0 0 200 6"
        preserveAspectRatio="none"
        aria-hidden="true"
        focusable="false"
      >
        <path d="M1 3.4C34 1.6 62 4.4 98 3S164 1.8 199 3.6" />
      </svg>
    </button>
  );
}
