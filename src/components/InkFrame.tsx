import { memo } from "react";
import { inkHatchPath, inkRectPath } from "../lib/inkPath";
import { useElementSize } from "../lib/useElementSize";

export type InkFrameVariant = "box" | "slot" | "button";
export type InkFrameFill = "none" | "paper" | "hatch";

interface InkFrameProps {
  variant?: InkFrameVariant;
  fill?: InkFrameFill;
  strokeWidth?: number;
  seed?: number;
}

const VARIANTS = {
  box: { strokeWidth: 2.4, amplitude: 1.8, double: true },
  slot: { strokeWidth: 2, amplitude: 1.4, double: false },
  button: { strokeWidth: 1.4, amplitude: 1, double: true },
} as const;

const FILLS = {
  none: "none",
  paper: "var(--paper)",
  hatch: "var(--paper)",
} as const;

function InkFrame({
  variant = "box",
  fill = "none",
  strokeWidth,
  seed = 1,
}: InkFrameProps) {
  const [ref, { width, height }] = useElementSize<HTMLSpanElement>();
  const style = VARIANTS[variant];
  const stroke = strokeWidth ?? style.strokeWidth;
  const inset = stroke / 2 + style.amplitude;
  const ready = width > inset * 2 && height > inset * 2;

  return (
    <span ref={ref} className="ink-frame" aria-hidden="true">
      {ready && (
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          focusable="false"
        >
          <path
            d={inkRectPath(width, height, inset, seed, style.amplitude)}
            fill={FILLS[fill]}
            stroke="var(--ink)"
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={variant === "slot" ? "8 7 10 8 7 9" : undefined}
          />
          {fill === "hatch" && (
            <path
              d={inkHatchPath(width, height, inset, seed)}
              fill="none"
              stroke="var(--ink-wash-strong)"
              strokeWidth={2.6}
              strokeLinecap="round"
            />
          )}
          {style.double && (
            <path
              d={inkRectPath(
                width,
                height,
                inset,
                seed + 97,
                style.amplitude * 1.5,
              )}
              fill="none"
              stroke="var(--ink-soft)"
              strokeWidth={stroke * 0.5}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
        </svg>
      )}
    </span>
  );
}

export default memo(InkFrame);
