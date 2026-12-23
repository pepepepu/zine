import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useEffect, type ChangeEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ZineFace, ZineScribble } from "../components/InkArt";
import InkFrame from "../components/InkFrame";
import InkIcon from "../components/InkIcon";
import { pageVariants } from "../lib/motion";
import { PAPER_HEX } from "../lib/theme";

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

  const [images, setImages] = useState<(string | null)[]>(Array(8).fill(null));
  const [toastMessage, setToastMessage] = useState("");
  const fileInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [imgObj, setImgObj] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dragRef = useRef({
    isDragging: false,
    startX: 0,
    startY: 0,
    initPanX: 0,
    initPanY: 0,
  });

  const handleUpload = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newImages = [...images];
    let currentSlotIndex = index;
    let hasSizeError = false;
    for (let i = 0; i < files.length; i++) {
      while (currentSlotIndex < 8 && newImages[currentSlotIndex] !== null)
        currentSlotIndex++;
      if (currentSlotIndex >= 8) break;
      const file = files[i];
      if (file.size > 5242880) {
        hasSizeError = true;
        continue;
      }
      const url = URL.createObjectURL(file);
      newImages[currentSlotIndex] = url;
      currentSlotIndex++;
    }
    setImages(newImages);
    if (hasSizeError) {
      setToastMessage("A imagem deve ter no máximo 5MB.");
      setTimeout(() => setToastMessage(""), 3000);
    }
    if (fileInputRefs.current[index]) fileInputRefs.current[index]!.value = "";
  };

  const handleRemove = (index: number) => {
    const newImages = [...images];
    if (newImages[index]) {
      URL.revokeObjectURL(newImages[index] as string);
      newImages[index] = null;
      setImages(newImages);
    }
  };

  useEffect(() => {
    const source = editingIndex === null ? null : images[editingIndex];
    if (!source) return;
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = () => {
      setImgObj(img);
      setZoom(1);
      setRotation(0);
      setFlipH(false);
      setPan({ x: 0, y: 0 });
    };
    img.src = source;
    return () => {
      img.onload = null;
    };
  }, [editingIndex, images]);

  const closeEditor = () => {
    setEditingIndex(null);
    setImgObj(null);
  };

  useEffect(() => {
    if (!imgObj || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const targetW = 200;
    const targetH = 300;
    canvas.width = targetW;
    canvas.height = targetH;
    ctx.fillStyle = PAPER_HEX;
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.translate(targetW / 2 + pan.x, targetH / 2 + pan.y);
    ctx.rotate((rotation * Math.PI) / 180);
    if (flipH) ctx.scale(-1, 1);
    const isRotated = rotation % 180 !== 0;
    const w = isRotated ? imgObj.height : imgObj.width;
    const h = isRotated ? imgObj.width : imgObj.height;
    const scaleCover = Math.max(targetW / w, targetH / h) * zoom;
    const drawW = imgObj.width * scaleCover;
    const drawH = imgObj.height * scaleCover;
    ctx.drawImage(imgObj, -drawW / 2, -drawH / 2, drawW, drawH);
  }, [imgObj, zoom, rotation, flipH, pan]);

  const handleSaveEdit = () => {
    if (!imgObj || editingIndex === null) return;
    const targetW = 800;
    const targetH = 1200;
    const scaleMultiplier = targetW / 200;
    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = PAPER_HEX;
    ctx.fillRect(0, 0, targetW, targetH);
    ctx.translate(
      targetW / 2 + pan.x * scaleMultiplier,
      targetH / 2 + pan.y * scaleMultiplier,
    );
    ctx.rotate((rotation * Math.PI) / 180);
    if (flipH) ctx.scale(-1, 1);
    const isRotated = rotation % 180 !== 0;
    const w = isRotated ? imgObj.height : imgObj.width;
    const h = isRotated ? imgObj.width : imgObj.height;
    const scaleCover = Math.max(targetW / w, targetH / h) * zoom;
    const drawW = imgObj.width * scaleCover;
    const drawH = imgObj.height * scaleCover;
    ctx.drawImage(imgObj, -drawW / 2, -drawH / 2, drawW, drawH);
    const newUrl = canvas.toDataURL("image/jpeg", 0.9);
    const newImages = [...images];
    newImages[editingIndex] = newUrl;
    setImages(newImages);
    closeEditor();
  };

  const btnStyle = {
    background: "none",
    border: "none",
    color: "var(--ink)",
    padding: "8px 12px",
    fontSize: "12px",
    fontWeight: 700,
    cursor: "pointer",
    textTransform: "uppercase" as const,
  };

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
          {images.map((img, i) => (
            <div
              key={i}
              className="ink-framed"
              onClick={() => !img && fileInputRefs.current[i]?.click()}
              style={{
                width: "100%",
                aspectRatio: "1/1.5",
                position: "relative",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                cursor: img ? "default" : "pointer",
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

              {!img && (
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

              {img && (
                <>
                  <img
                    src={img}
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
                        handleRemove(i);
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
            images.some((img) => img !== null)
              ? navigate("/download", { state: { images } })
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
        {editingIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "var(--ink-overlay)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 200,
            }}
          >
            <div
              className="ink-framed"
              style={{
                width: "320px",
                padding: "40px 30px",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "20px",
              }}
            >
              <InkFrame variant="box" fill="paper" seed={7} />

              <div
                style={{
                  zIndex: 1,
                  width: "100%",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "16px",
                }}
              >
                <p
                  style={{
                    margin: 0,
                    color: "var(--ink)",
                    fontWeight: 800,
                    fontSize: "14px",
                  }}
                >
                  AJUSTAR IMAGEM
                </p>

                <canvas
                  ref={canvasRef}
                  onPointerDown={(e) =>
                    (dragRef.current = {
                      isDragging: true,
                      startX: e.clientX,
                      startY: e.clientY,
                      initPanX: pan.x,
                      initPanY: pan.y,
                    })
                  }
                  onPointerMove={(e) =>
                    dragRef.current.isDragging &&
                    setPan({
                      x:
                        dragRef.current.initPanX +
                        (e.clientX - dragRef.current.startX),
                      y:
                        dragRef.current.initPanY +
                        (e.clientY - dragRef.current.startY),
                    })
                  }
                  onPointerUp={() => (dragRef.current.isDragging = false)}
                  onPointerLeave={() => (dragRef.current.isDragging = false)}
                  style={{
                    width: "200px",
                    height: "300px",
                    border: "1px solid var(--ink)",
                    cursor: "grab",
                    touchAction: "none",
                  }}
                />

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    width: "100%",
                  }}
                >
                  <button
                    className="ink-framed"
                    onClick={() => setRotation((r) => r + 90)}
                    style={btnStyle}
                  >
                    <InkFrame variant="button" seed={41} />⟳ Girar
                  </button>
                  <button
                    className="ink-framed"
                    onClick={() => setFlipH((f) => !f)}
                    style={btnStyle}
                  >
                    <InkFrame variant="button" seed={42} />↔ Espelhar
                  </button>
                </div>

                <div
                  style={{
                    width: "100%",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <label
                    style={{
                      color: "var(--ink)",
                      fontSize: "11px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                    }}
                  >
                    Zoom
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="ink-range"
                  />
                </div>

                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    width: "100%",
                    marginTop: "10px",
                  }}
                >
                  <button
                    onClick={closeEditor}
                    style={{
                      ...btnStyle,
                      textDecoration: "underline",
                    }}
                  >
                    Cancelar
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="ink-framed"
                    style={{ ...btnStyle, color: "var(--paper)" }}
                  >
                    <InkFrame variant="button" fill="ink" seed={43} />
                    Salvar
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
