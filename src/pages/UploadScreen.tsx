import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import ImageEditor from "../components/ImageEditor";
import { ZineFace, ZineScribble } from "../components/InkArt";
import InkFrame from "../components/InkFrame";
import InkIcon from "../components/InkIcon";
import { SLOT_COUNT, useZine } from "../context/zineStore";
import { pageVariants } from "../lib/motion";

const MAX_FILE_SIZE = 5242880;

const PAGE_LABELS = [
  "Capa",
  "Verso",
  "Pág 6",
  "Pág 5",
  "Pág 1",
  "Pág 2",
  "Pág 3",
  "Pág 4",
];

export default function UploadScreen() {
  const navigate = useNavigate();

  const { slots, setPhoto, updateTransform, removePhoto } = useZine();
  const [toastMessage, setToastMessage] = useState("");
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const editingSlot = editingIndex === null ? null : slots[editingIndex];

  const handleUpload = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    let target = index;
    let hasSizeError = false;
    for (const file of files) {
      while (target < SLOT_COUNT && slots[target] !== null) target++;
      if (target >= SLOT_COUNT) break;
      if (file.size > MAX_FILE_SIZE) {
        hasSizeError = true;
        continue;
      }
      setPhoto(target, file);
      target++;
    }
    if (hasSizeError) {
      setToastMessage("A imagem deve ter no máximo 5MB.");
      setTimeout(() => setToastMessage(""), 3000);
    }
  };

  const closeEditor = () => setEditingIndex(null);

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      style={{
        width: "100%",
        height: "100dvh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "60px 30px",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <div
        style={{
          width: "50px",
          height: "50px",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ZineScribble alive />
      </div>

      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          width: "100%",
          gap: "40px",
        }}
      >
        <p
          style={{
            fontSize: "12px",
            color: "var(--ink)",
            fontWeight: 700,
          }}
        >
          envie as imagens para criar seu zine
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "12px",
            width: "100%",
            maxWidth: "600px",
          }}
        >
          {slots.map((slot, i) => (
            <div
              key={i}
              className="ink-framed"
              onClick={() => !slot && fileInputRefs.current[i]?.click()}
              style={{
                width: "100%",
                aspectRatio: "1/1.5",
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                cursor: slot ? "default" : "pointer",
              }}
            >
              <div
                className="ink-framed"
                style={{
                  position: "absolute",
                  bottom: "4px",
                  left: "4px",
                  color: "var(--ink)",
                  padding: "3px 6px",
                  fontSize: "8px",
                  fontWeight: 800,
                  textTransform: "uppercase",
                  pointerEvents: "none",
                  zIndex: 2,
                }}
              >
                <InkFrame
                  variant="button"
                  fill="paper"
                  strokeWidth={1}
                  seed={i + 31}
                />
                {PAGE_LABELS[i]}
              </div>

              {!slot && (
                <>
                  <InkFrame variant="slot" seed={i + 11} />

                  <div
                    style={{
                      width: "32px",
                      height: "32px",
                      pointerEvents: "none",
                    }}
                  >
                    <InkIcon name="upload" />
                  </div>
                </>
              )}

              {slot && (
                <>
                  <img
                    src={slot.previewUrl}
                    alt=""
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      top: "4px",
                      right: "4px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "4px",
                      zIndex: 3,
                    }}
                  >
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removePhoto(i);
                      }}
                      style={{
                        width: "24px",
                        height: "24px",
                        background: "var(--paper)",
                        border: "none",
                        padding: "2px",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <InkIcon name="close" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingIndex(i);
                      }}
                      style={{
                        width: "24px",
                        height: "24px",
                        background: "var(--paper)",
                        border: "none",
                        padding: "4px",
                        cursor: "pointer",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                      }}
                    >
                      <InkIcon name="edit" />
                    </button>
                  </div>
                </>
              )}
              <input
                type="file"
                multiple
                accept="image/*"
                ref={(el) => {
                  fileInputRefs.current[i] = el;
                }}
                style={{ display: "none" }}
                onChange={(e) => handleUpload(i, e)}
              />
            </div>
          ))}
        </div>
        <button
          onClick={() =>
            slots.some((slot) => slot !== null)
              ? navigate("/download")
              : (setToastMessage("Envie pelo menos 1 foto"),
                setTimeout(() => setToastMessage(""), 3000))
          }
          style={{
            background: "none",
            border: "none",
            color: "var(--ink)",
            fontSize: "0.9rem",
            fontWeight: "800",
            textDecoration: "underline",
            cursor: "pointer",
          }}
        >
          gerar meu zine
        </button>
      </div>

      <div style={{ width: "30px", height: "30px" }}>
        <ZineFace alive />
      </div>

      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: -100, x: "-50%" }}
            className="ink-framed"
            style={{
              position: "absolute",
              top: "50px",
              left: "50%",
              width: "280px",
              height: "60px",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 100,
            }}
          >
            <InkFrame variant="box" fill="paper" seed={5} />
            <span
              style={{
                color: "var(--ink)",
                fontWeight: 800,
                fontSize: "12px",
                textAlign: "center",
                zIndex: 1,
                padding: "0 10px",
                textTransform: "uppercase",
              }}
            >
              {toastMessage}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {editingIndex !== null && editingSlot && (
          <ImageEditor
            key={editingSlot.originalUrl}
            slot={editingSlot}
            onCancel={closeEditor}
            onRemove={() => {
              closeEditor();
              removePhoto(editingIndex);
            }}
            onSave={async (transform, image) => {
              await updateTransform(editingIndex, transform, image);
              closeEditor();
            }}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
