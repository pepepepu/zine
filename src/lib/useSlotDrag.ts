import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent,
} from "react";

const DRAG_THRESHOLD = 6;

export interface SlotDrag {
  from: number;
  over: number | null;
}

export const findSlot = (target: EventTarget | null) => {
  const slot =
    target instanceof Element
      ? target.closest<HTMLElement>("[data-slot]")
      : null;
  return slot ? Number(slot.dataset.slot) : null;
};

export function useSlotDrag(onDrop: (from: number, to: number) => void) {
  const [drag, setDrag] = useState<SlotDrag | null>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef({ x: 0, y: 0 });
  const draggedRef = useRef(false);
  const stopRef = useRef<(() => void) | null>(null);
  const onDropRef = useRef(onDrop);

  useEffect(() => {
    onDropRef.current = onDrop;
  }, [onDrop]);

  useEffect(() => () => stopRef.current?.(), []);

  const placeGhost = useCallback((node: HTMLDivElement | null) => {
    ghostRef.current = node;
    const { x, y } = positionRef.current;
    if (node) node.style.transform = `translate(${x}px, ${y}px)`;
  }, []);

  const startDrag = useCallback(
    (from: number, event: PointerEvent<HTMLElement>) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      stopRef.current?.();
      const { pointerId, clientX, clientY } = event;
      let current: SlotDrag | null = null;

      const move = (next: globalThis.PointerEvent) => {
        if (next.pointerId !== pointerId) return;
        const distance = Math.hypot(
          next.clientX - clientX,
          next.clientY - clientY,
        );
        if (!current && distance < DRAG_THRESHOLD) return;
        positionRef.current = { x: next.clientX, y: next.clientY };
        placeGhost(ghostRef.current);
        const over = findSlot(
          document.elementFromPoint(next.clientX, next.clientY),
        );
        if (current && current.over === over) return;
        current = { from, over };
        setDrag(current);
      };

      const stop = () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", finish);
        window.removeEventListener("pointercancel", stop);
        window.removeEventListener("blur", stop);
        window.removeEventListener("keydown", cancel);
        stopRef.current = null;
        if (!current) return;
        draggedRef.current = true;
        window.setTimeout(() => {
          draggedRef.current = false;
        });
        setDrag(null);
      };

      const finish = (next: globalThis.PointerEvent) => {
        if (next.pointerId !== pointerId) return;
        const result = current;
        stop();
        if (result && result.over !== null && result.over !== from)
          onDropRef.current(from, result.over);
      };

      const cancel = (next: KeyboardEvent) => {
        if (next.key === "Escape") stop();
      };

      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", finish);
      window.addEventListener("pointercancel", stop);
      window.addEventListener("blur", stop);
      window.addEventListener("keydown", cancel);
      stopRef.current = stop;
    },
    [placeGhost],
  );

  const wasDragged = useCallback(() => draggedRef.current, []);

  return { drag, startDrag, placeGhost, wasDragged };
}
