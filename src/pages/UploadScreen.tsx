import { AnimatePresence, motion } from "framer-motion";
import {
  Fragment,
  useCallback,
  useRef,
  useState,
  type ChangeEvent,
  type DragEvent,
} from "react";
import { useNavigate } from "react-router-dom";
import ImageEditor from "../components/ImageEditor";
import { ZineFace, ZineScribble } from "../components/InkArt";
import InkButton from "../components/InkButton";
import InkDialog from "../components/InkDialog";
import InkFrame from "../components/InkFrame";
import InkIcon from "../components/InkIcon";
import UploadSlot, { type SwapStage } from "../components/UploadSlot";
import { useZine } from "../context/zineStore";
import { pageVariants } from "../lib/motion";
import { describeRejections, planUpload } from "../lib/uploadPlan";
import { useMediaQuery } from "../lib/useMediaQuery";
import { findSlot, useSlotDrag } from "../lib/useSlotDrag";
import {
  PAGE_LABELS,
  READING_ORDER,
  SHEET_ORDER,
  SLOT_COUNT,
} from "../lib/zineLayout";

const SHEET_COLUMNS = 4;

const hasFiles = (event: DragEvent) =>
  Array.from(event.dataTransfer.types).includes("Files");

export default function UploadScreen() {
  const navigate = useNavigate();
  const { slots, setPhoto, updateTransform, removePhoto, swapSlots } =
    useZine();
  const isSheet = useMediaQuery("(min-width: 768px)");
  const [notice, setNotice] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isSwapping, setIsSwapping] = useState(false);
  const [swapFrom, setSwapFrom] = useState<number | null>(null);
  const [isReceiving, setIsReceiving] = useState(false);
  const [fileOver, setFileOver] = useState<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pickTargetRef = useRef<number | null>(null);

  const filledCount = slots.filter((slot) => slot !== null).length;
  const editingSlot = editingIndex === null ? null : slots[editingIndex];
  const order = isSheet ? SHEET_ORDER : READING_ORDER;
  const swapStage: SwapStage = !isSwapping
    ? "off"
    : swapFrom === null
      ? "source"
      : "target";

  const placeFiles = (files: File[], start: number | null) => {
    const filled = slots.map((slot) => slot !== null);
    const plan = planUpload(files, filled, start);
    plan.placements.forEach(({ index, file }) => setPhoto(index, file));
    const rejections = describeRejections(plan);
    setNotice(rejections);
    return rejections;
  };

  const stopSwapping = () => {
    setIsSwapping(false);
    setSwapFrom(null);
  };

  const swap = useCallback(
    (from: number, to: number) => {
      swapSlots(from, to);
      setNotice(`${PAGE_LABELS[from]} e ${PAGE_LABELS[to]} trocaram de lugar.`);
    },
    [swapSlots],
  );

  const { drag, startDrag, placeGhost, wasDragged } = useSlotDrag(swap);
  const draggedSlot = drag && slots[drag.from];

  const pickFiles = (target: number | null) => {
    const input = inputRef.current;
    if (!input) return;
    pickTargetRef.current = target;
    input.value = "";
    input.click();
  };

  const requestPhotos = () => {
    stopSwapping();
    if (filledCount === SLOT_COUNT) {
      setNotice(
        "as 8 páginas já têm foto. toque em uma página para trocar ou remover.",
      );
      return;
    }
    pickFiles(null);
  };

  const handlePick = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);
    if (files.length > 0) placeFiles(files, pickTargetRef.current);
  };

  const activateSlot = (index: number) => {
    if (wasDragged()) return;
    if (!isSwapping) {
      setNotice("");
      if (slots[index]) setEditingIndex(index);
      else pickFiles(index);
      return;
    }
    if (swapFrom === null) {
      setSwapFrom(index);
    } else if (swapFrom === index) {
      setSwapFrom(null);
    } else {
      swap(swapFrom, index);
      stopSwapping();
    }
  };

  const toggleSwapping = () => {
    setNotice("");
    if (isSwapping) stopSwapping();
    else setIsSwapping(true);
  };

  const trackFiles = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
    setIsReceiving(true);
    setFileOver(findSlot(event.target));
  };

  const stopReceiving = () => {
    setIsReceiving(false);
    setFileOver(null);
  };

  const leaveFiles = (event: DragEvent) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    stopReceiving();
  };

  const dropFiles = (event: DragEvent) => {
    if (!hasFiles(event)) return;
    event.preventDefault();
    stopReceiving();
    stopSwapping();
    placeFiles(Array.from(event.dataTransfer.files), findSlot(event.target));
  };

  const generate = () => {
    if (filledCount === SLOT_COUNT) navigate("/download");
    else setIsConfirming(true);
  };

  const closeEditor = () => setEditingIndex(null);

  const message =
    swapStage === "source"
      ? "escolha a página de origem"
      : swapStage === "target"
        ? "escolha a página de destino"
        : isReceiving
          ? "solte para colocar no zine"
          : notice;

  return (
    <motion.main
      className="upload"
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      onDragEnter={trackFiles}
      onDragOver={trackFiles}
      onDragLeave={leaveFiles}
      onDrop={dropFiles}
      onKeyDown={(event) => {
        if (event.key === "Escape" && isSwapping) stopSwapping();
      }}
    >
      <header className="upload__header">
        <div className="upload__scribble">
          <ZineScribble alive />
        </div>
        <h1 className="upload__title">envie as imagens para criar seu zine</h1>
        <div className="upload__controls">
          <p className="upload__count">
            {filledCount}/{SLOT_COUNT} páginas
          </p>
          <InkButton seed={51} onClick={requestPhotos}>
            enviar várias fotos
          </InkButton>
          <InkButton
            seed={52}
            disabled={filledCount === 0}
            aria-pressed={isSwapping}
            onClick={toggleSwapping}
          >
            {isSwapping ? "cancelar troca" : "trocar ordem"}
          </InkButton>
        </div>
      </header>

      <div className="upload__status" role="status">
        {message && (
          <p className="ink-framed upload__notice">
            <InkFrame variant="button" fill="paper" seed={53} />
            {message}
          </p>
        )}
      </div>

      <section
        className={`ink-framed sheet ${isReceiving ? "sheet--receiving" : ""}`}
        aria-label="páginas do zine"
      >
        {isSheet && (
          <p className="sheet__legend">fileira superior · gira 180° no pdf</p>
        )}
        <div className="sheet__grid">
          {order.map((index, position) => (
            <Fragment key={index}>
              {isSheet && position === SHEET_COLUMNS && (
                <div className="sheet__fold" aria-hidden="true">
                  <span className="sheet__cut">
                    <InkIcon name="scissors" size={14} />
                    corte
                  </span>
                </div>
              )}
              <UploadSlot
                index={index}
                slot={slots[index]}
                swapStage={swapStage}
                isSource={swapFrom === index || drag?.from === index}
                isOver={
                  fileOver === index ||
                  (drag !== null && drag.over === index && drag.from !== index)
                }
                onActivate={activateSlot}
                onGrab={startDrag}
              />
            </Fragment>
          ))}
        </div>
      </section>

      <div className="upload__bar">
        <InkButton
          strong
          seed={54}
          disabled={filledCount === 0}
          aria-describedby={filledCount === 0 ? "upload-hint" : undefined}
          onClick={generate}
        >
          gerar meu zine
        </InkButton>
        {filledCount === 0 && (
          <p id="upload-hint" className="upload__hint">
            envie pelo menos 1 foto para gerar
          </p>
        )}
      </div>

      <footer className="upload__face">
        <ZineFace alive />
      </footer>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={handlePick}
      />

      {draggedSlot && (
        <div ref={placeGhost} className="slot-ghost" aria-hidden="true">
          <img src={draggedSlot.previewUrl} alt="" />
        </div>
      )}

      <AnimatePresence>
        {editingIndex !== null && editingSlot && (
          <ImageEditor
            key="editor"
            slot={editingSlot}
            onCancel={closeEditor}
            onRemove={() => {
              closeEditor();
              removePhoto(editingIndex);
            }}
            onReplace={(file) => placeFiles([file], editingIndex)}
            onSave={async (transform, image) => {
              await updateTransform(editingIndex, transform, image);
              closeEditor();
            }}
          />
        )}
        {isConfirming && (
          <InkDialog
            key="confirm"
            title="gerar com páginas em branco?"
            onClose={() => setIsConfirming(false)}
          >
            <p className="dialog__text">
              você preencheu {filledCount} de {SLOT_COUNT} páginas. as páginas
              vazias sairão em branco no pdf para você desenhar à mão.
            </p>
            <div className="dialog__actions">
              <button
                type="button"
                className="ink-link"
                onClick={() => setIsConfirming(false)}
              >
                voltar
              </button>
              <InkButton
                strong
                seed={55}
                onClick={() => {
                  setIsConfirming(false);
                  navigate("/download");
                }}
              >
                gerar assim mesmo
              </InkButton>
            </div>
          </InkDialog>
        )}
      </AnimatePresence>
    </motion.main>
  );
}
