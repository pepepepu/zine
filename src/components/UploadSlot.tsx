import { memo, useState, type PointerEvent } from "react";
import type { ZineSlot } from "../context/zineStore";
import { PAGE_LABELS, describeOwner } from "../lib/zineLayout";
import InkFrame from "./InkFrame";
import InkIcon from "./InkIcon";

export type SwapStage = "off" | "source" | "target";

interface UploadSlotProps {
  index: number;
  slot: ZineSlot | null;
  swapStage: SwapStage;
  isSource: boolean;
  isOver: boolean;
  onActivate: (index: number) => void;
  onGrab: (index: number, event: PointerEvent<HTMLElement>) => void;
}

const describeAction = (
  index: number,
  filled: boolean,
  swapStage: SwapStage,
  isSource: boolean,
) => {
  const label = PAGE_LABELS[index];
  if (swapStage === "source") return `Escolher ${label} como origem`;
  if (swapStage === "target")
    return isSource
      ? `Desmarcar ${label} como origem`
      : `Trocar de lugar com ${label}`;
  return filled
    ? `Ajustar foto ${describeOwner(index)}`
    : `Enviar foto para ${label}`;
};

function UploadSlot({
  index,
  slot,
  swapStage,
  isSource,
  isOver,
  onActivate,
  onGrab,
}: UploadSlotProps) {
  const [unreadableUrl, setUnreadableUrl] = useState<string | null>(null);
  const isUnreadable = slot !== null && slot.previewUrl === unreadableUrl;
  const isMarked = isSource || isOver;
  const classes = [
    "ink-framed slot",
    slot && "slot--filled",
    isMarked && "slot--marked",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type="button"
      className={classes}
      data-slot={index}
      disabled={swapStage === "source" && !slot}
      aria-label={describeAction(index, slot !== null, swapStage, isSource)}
      aria-pressed={swapStage === "off" ? undefined : isSource}
      onClick={() => onActivate(index)}
      onPointerDown={(event) => {
        if (slot && swapStage === "off") onGrab(index, event);
      }}
    >
      {slot && !isUnreadable && (
        <img
          className="slot__photo"
          src={slot.previewUrl}
          alt=""
          draggable={false}
          onError={() => setUnreadableUrl(slot.previewUrl)}
        />
      )}
      <InkFrame
        variant={slot ? "button" : "slot"}
        strokeWidth={isMarked ? 4 : 2}
        seed={index + 11}
      />
      {!slot && (
        <span className="slot__hint">
          <InkIcon name="upload" size={30} />
        </span>
      )}
      {isUnreadable && (
        <span className="slot__hint">não abriu. toque para trocar</span>
      )}
      <span className="ink-framed slot__label">
        <InkFrame
          variant="button"
          fill="paper"
          strokeWidth={1.2}
          seed={index + 31}
        />
        {PAGE_LABELS[index]}
      </span>
    </button>
  );
}

export default memo(UploadSlot);
