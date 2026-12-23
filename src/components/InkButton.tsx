import type { ButtonHTMLAttributes } from "react";
import InkFrame from "./InkFrame";

interface InkButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  strong?: boolean;
  seed?: number;
}

export default function InkButton({
  strong = false,
  seed = 1,
  className = "",
  children,
  ...rest
}: InkButtonProps) {
  return (
    <button
      type="button"
      className={`ink-framed ink-button ${strong ? "ink-button--strong" : ""} ${className}`}
      {...rest}
    >
      <InkFrame
        variant="button"
        fill={strong ? "hatch" : "paper"}
        strokeWidth={strong ? 2.8 : undefined}
        seed={seed}
      />
      {children}
    </button>
  );
}
