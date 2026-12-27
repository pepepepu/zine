import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ChangeEvent,
  type PointerEvent,
} from "react";
import type { ZineSlot } from "../context/zineStore";
import { getImageSize, loadImage } from "../lib/imageRender";
import {
  DEFAULT_TRANSFORM,
  MAX_ZOOM,
  MIN_ZOOM,
  drawTransformed,
  flipHorizontally,
  panTo,
  rotateClockwise,
  zoomTo,
  type Size,
  type ZineTransform,
} from "../lib/imageTransform";
import { useElementSize } from "../lib/useElementSize";
import InkDialog from "./InkDialog";
import InkFrame from "./InkFrame";
import InkIcon from "./InkIcon";

interface EditorBodyProps {
  slot: ZineSlot;
  onCancel: () => void;
  onSave: (transform: ZineTransform, image: HTMLImageElement) => Promise<void>;
}

interface ImageEditorProps extends EditorBodyProps {
  onRemove: () => void;
  onReplace: (file: File) => Promise<string>;
}

const subscribeToResize = (notify: () => void) => {
  window.addEventListener("resize", notify);
  return () => window.removeEventListener("resize", notify);
};

const getPixelRatio = () => window.devicePixelRatio || 1;

const toolStyle: CSSProperties = {
  flex: 1,
  minHeight: "56px",
  padding: "8px 4px",
  display: "flex",
  flexDirection: "column",
  justifyContent: "center",
  alignItems: "center",
  gap: "4px",
  fontSize: "11px",
  fontWeight: 700,
  textTransform: "uppercase",
};

function EditorBody({ slot, onCancel, onSave }: EditorBodyProps) {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [transform, setTransform] = useState(slot.transform);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [canvasRef, canvasSize] = useElementSize<HTMLCanvasElement>();
  const pixelRatio = useSyncExternalStore(subscribeToResize, getPixelRatio);
  const frameRef = useRef(0);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const { originalUrl } = slot;

  useEffect(() => {
    let active = true;
    loadImage(originalUrl).then(
      (loaded) => active && setImage(loaded),
      () => active && setLoadFailed(true),
    );
    return () => {
      active = false;
      cancelAnimationFrame(frameRef.current);
    };
  }, [originalUrl]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !image || canvasSize.width === 0) return;
    const width = Math.round(canvasSize.width * pixelRatio);
    const height = Math.round(canvasSize.height * pixelRatio);
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    drawTransformed(ctx, image, getImageSize(image), transform, {
      width,
      height,
    });
  }, [canvasRef, canvasSize, image, pixelRatio, transform]);

  const update = (
    change: (source: Size, current: ZineTransform) => ZineTransform,
  ) => {
    if (!image) return;
    const source = getImageSize(image);
    setTransform((current) => change(source, current));
  };

  const startDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!image || dragRef.current) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      panX: transform.panX,
      panY: transform.panY,
    };
  };

  const drag = (event: PointerEvent<HTMLCanvasElement>) => {
    const start = dragRef.current;
    if (!start || start.pointerId !== event.pointerId) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const panX = start.panX + (event.clientX - start.startX) / bounds.width;
    const panY = start.panY + (event.clientY - start.startY) / bounds.height;
    cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() =>
      update((source, current) => panTo(source, current, panX, panY)),
    );
  };

  const endDrag = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dragRef.current?.pointerId === event.pointerId) dragRef.current = null;
  };

  const save = async () => {
    if (!image || isSaving) return;
    setIsSaving(true);
    setSaveFailed(false);
    try {
      await onSave(transform, image);
    } catch {
      setSaveFailed(true);
      setIsSaving(false);
    }
  };

  const locked = !image || isSaving;
  const lockedStyle = { opacity: locked ? 0.45 : 1 };

  return (
    <>
      <div
        className="ink-framed"
        style={{ padding: "7px", width: "min(214px, 30dvh)" }}
      >
        <InkFrame variant="box" strokeWidth={2} seed={17} />
        <canvas
          ref={canvasRef}
          onPointerDown={startDrag}
          onPointerMove={drag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          className="editor-canvas"
        />
        {loadFailed && (
          <p
            role="alert"
            style={{
              position: "absolute",
              inset: "14px",
              display: "flex",
              alignItems: "center",
              textAlign: "center",
              fontSize: "11px",
              fontWeight: 700,
            }}
          >
            não foi possível abrir esta foto. o arquivo pode estar corrompido ou
            em um formato que o navegador não lê. troque por um jpg ou png.
          </p>
        )}
      </div>

      {!loadFailed && (
        <p style={{ fontSize: "11px", fontWeight: 600 }}>
          arraste a foto para enquadrar
        </p>
      )}

      <div
        style={{ display: "flex", gap: "8px", width: "100%", ...lockedStyle }}
      >
        <button
          type="button"
          className="ink-framed"
          disabled={locked}
          onClick={() => update(rotateClockwise)}
          style={toolStyle}
        >
          <InkFrame variant="button" seed={41} />
          <InkIcon name="rotate" size={18} />
          girar
        </button>
        <button
          type="button"
          className="ink-framed"
          disabled={locked}
          aria-pressed={transform.flipH}
          onClick={() => update(flipHorizontally)}
          style={toolStyle}
        >
          <InkFrame variant="button" seed={42} />
          <InkIcon name="flip" size={18} />
          espelhar
        </button>
        <button
          type="button"
          className="ink-framed"
          disabled={locked}
          onClick={() => update(() => DEFAULT_TRANSFORM)}
          style={toolStyle}
        >
          <InkFrame variant="button" seed={43} />
          <InkIcon name="reset" size={18} />
          resetar
        </button>
      </div>

      <label
        style={{
          display: "flex",
          alignItems: "center",
          gap: "12px",
          width: "100%",
          fontSize: "11px",
          fontWeight: 700,
          ...lockedStyle,
        }}
      >
        ZOOM
        <input
          type="range"
          min={MIN_ZOOM}
          max={MAX_ZOOM}
          step="0.01"
          value={transform.zoom}
          disabled={locked}
          onChange={(event) => {
            const zoom = Number(event.target.value);
            update((source, current) => zoomTo(source, current, zoom));
          }}
          className="ink-range"
        />
        <output style={{ minWidth: "4ch", textAlign: "right" }}>
          {transform.zoom.toFixed(1)}x
        </output>
      </label>

      {saveFailed && (
        <p role="alert" style={{ fontSize: "11px", fontWeight: 700 }}>
          não foi possível salvar o ajuste. tente de novo.
        </p>
      )}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          width: "100%",
        }}
      >
        <button type="button" onClick={onCancel} className="ink-link">
          CANCELAR
        </button>
        <button
          type="button"
          className="ink-framed"
          disabled={locked}
          onClick={save}
          style={{
            minHeight: "48px",
            padding: "0 28px",
            fontSize: "14px",
            fontWeight: 800,
            textTransform: "uppercase",
            ...lockedStyle,
          }}
        >
          <InkFrame variant="button" fill="hatch" strokeWidth={2.8} seed={44} />
          salvar
        </button>
      </div>
    </>
  );
}

export default function ImageEditor({
  slot,
  onCancel,
  onRemove,
  onReplace,
  onSave,
}: ImageEditorProps) {
  const [rejection, setRejection] = useState("");
  const [isReplacing, setIsReplacing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const replace = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setRejection("");
    setIsReplacing(true);
    setRejection(await onReplace(file));
    setIsReplacing(false);
  };

  return (
    <InkDialog title="ajustar imagem" onClose={onCancel}>
      <EditorBody
        key={slot.originalUrl}
        slot={slot}
        onCancel={onCancel}
        onSave={onSave}
      />
      {rejection && (
        <p role="alert" className="dialog__alert">
          {rejection}
        </p>
      )}
      <div className="dialog__actions">
        <button
          type="button"
          className="ink-link"
          disabled={isReplacing}
          onClick={() => inputRef.current?.click()}
        >
          {isReplacing ? "abrindo foto..." : "trocar foto"}
        </button>
        <button type="button" className="ink-link" onClick={onRemove}>
          remover foto
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={replace}
      />
    </InkDialog>
  );
}
