import { usePresence } from "framer-motion";
import {
  useEffect,
  useId,
  useRef,
  type DragEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import InkFrame from "./InkFrame";
import InkIcon from "./InkIcon";

interface InkDialogProps {
  title: string;
  wide?: boolean;
  closable?: boolean;
  scrapbook?: boolean;
  onClose: () => void;
  children: ReactNode;
}

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled):not([hidden]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

const EXIT_DURATION = 200;

let lockCount = 0;
let releaseBody = () => {};

const lockScroll = () => {
  if (lockCount === 0) {
    const { body, documentElement } = document;
    const { overflow, paddingRight } = body.style;
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    body.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    releaseBody = () => {
      body.style.overflow = overflow;
      body.style.paddingRight = paddingRight;
    };
  }
  lockCount += 1;
  return () => {
    lockCount -= 1;
    if (lockCount === 0) releaseBody();
  };
};

const containDrag = (event: DragEvent) => {
  event.preventDefault();
  event.stopPropagation();
  if (event.type === "dragover") event.dataTransfer.dropEffect = "none";
};

export default function InkDialog({
  title,
  wide = false,
  closable = false,
  scrapbook = false,
  onClose,
  children,
}: InkDialogProps) {
  const titleId = useId();
  const [isPresent, safeToRemove] = usePresence();
  const sheetRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const pressedBackdropRef = useRef(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet || !isPresent) return;
    const previous =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    const unlock = lockScroll();
    sheet.focus({ preventScroll: true });

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [...sheet.querySelectorAll<HTMLElement>(FOCUSABLE)];
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      const outside = !sheet.contains(active) || active === sheet;
      if (!first) {
        event.preventDefault();
      } else if (event.shiftKey && (outside || active === first)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (outside || active === last)) {
        event.preventDefault();
        first.focus();
      }
    };

    const keepInside = (event: FocusEvent) => {
      if (event.target instanceof Node && !sheet.contains(event.target))
        sheet.focus({ preventScroll: true });
    };

    document.addEventListener("keydown", handleKey);
    document.addEventListener("focusin", keepInside);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("focusin", keepInside);
      unlock();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
    };
  }, [isPresent]);

  useEffect(() => {
    if (isPresent) return;
    const timer = window.setTimeout(safeToRemove, EXIT_DURATION);
    return () => window.clearTimeout(timer);
  }, [isPresent, safeToRemove]);

  const classes = [
    "dialog",
    scrapbook && "dialog--scrapbook",
    !isPresent && "dialog--leaving",
  ]
    .filter(Boolean)
    .join(" ");

  return createPortal(
    <div
      className={classes}
      onPointerDown={(event) => {
        pressedBackdropRef.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedBackdropRef.current && event.target === event.currentTarget)
          onClose();
      }}
      onDragEnter={containDrag}
      onDragOver={containDrag}
      onDrop={containDrag}
    >
      <div
        ref={sheetRef}
        className={`ink-framed dialog__sheet ${wide ? "dialog__sheet--wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <InkFrame variant="box" fill="paper" seed={7} />
        {closable && (
          <button
            type="button"
            className="dialog__close"
            aria-label="fechar"
            onClick={onClose}
          >
            <InkIcon name="close" size={22} />
          </button>
        )}
        <h2 id={titleId} className="dialog__title">
          {title}
        </h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}
