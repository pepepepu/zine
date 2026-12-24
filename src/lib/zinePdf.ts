import type { jsPDF } from "jspdf";
import type { ZineSlot, ZineSlots } from "../context/zineStore";
import { path1PP, path2PP, path3PP } from "../svgData/p-icon";
import { loadImage, renderToCanvas } from "./imageRender";
import { SCISSORS, SHEET, SHEET_CELLS } from "./sheetGeometry";
import { INK_HEX, INK_RGB, PRINT_SHEET_HEX } from "./theme";
import { describeOwner } from "./zineLayout";

export const PDF_FILE_NAME = "zine-rabiscado.pdf";

const PAGE_SIZE = { width: 680, height: 1020 };
const PAGE_QUALITY = 0.9;
const FACE = { width: 24, height: 28, scale: 12, printHeight: 10 };

const INSTRUCTIONS = [
  "PASSO A PASSO: 1. RECORTE AS MARGENS  |  2. DOBRE AO MEIO NA HORIZONTAL  |  3. DOBRE AS COLUNAS EM SANFONA",
  "4. CORTE APENAS A LINHA COM TESOURA NO CENTRO  |  5. DOBRE NA HORIZONTAL, EMPURRE AS PONTAS EM CRUZ E FECHE O LIVRINHO",
];

export class ZinePdfError extends Error {}

const guard = async <T>(task: () => Promise<T>, message: string) => {
  try {
    return await task();
  } catch (cause) {
    throw new ZinePdfError(message, { cause });
  }
};

const toBytes = async (canvas: HTMLCanvasElement) => {
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", PAGE_QUALITY),
  );
  canvas.width = 0;
  canvas.height = 0;
  if (!blob) throw new Error("página não exportada");
  return new Uint8Array(await blob.arrayBuffer());
};

const renderPage = async (slot: ZineSlot, upsideDown: boolean) => {
  const image = await loadImage(slot.originalUrl);
  return toBytes(
    renderToCanvas(image, slot.transform, PAGE_SIZE, {
      upsideDown,
      background: PRINT_SHEET_HEX,
    }),
  );
};

const renderFace = () => {
  const canvas = document.createElement("canvas");
  canvas.width = FACE.width * FACE.scale;
  canvas.height = FACE.height * FACE.scale;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas indisponível");
  ctx.scale(FACE.scale, FACE.scale);
  ctx.fillStyle = INK_HEX;
  [path1PP, path2PP, path3PP].forEach((path) =>
    ctx.fill(new Path2D(path), "evenodd"),
  );
  return canvas.toDataURL("image/png");
};

const drawGuides = (doc: jsPDF) => {
  const { left, right, top, bottom, middle, columns } = SHEET;
  const [cutStart, , cutEnd] = columns;

  doc.setLineWidth(0.15);
  doc.setLineDashPattern([1.5, 1.5], 0);
  doc.rect(left, top, right - left, bottom - top);

  doc.setLineWidth(0.1);
  doc.setLineDashPattern([0.4, 1.8], 0);
  columns.forEach((x) => doc.line(x, top, x, bottom));
  doc.line(left, middle, cutStart, middle);
  doc.line(cutEnd, middle, right, middle);

  doc.setLineWidth(0.45);
  doc.setLineDashPattern([3, 1.5], 0);
  doc.line(cutStart, middle, cutEnd, middle);

  doc.setLineWidth(0.35);
  doc.setLineDashPattern([], 0);
  SCISSORS.handles.forEach(([x, y]) => doc.circle(x, y, SCISSORS.radius, "S"));
  SCISSORS.blades.forEach(([x1, y1, x2, y2]) => doc.line(x1, y1, x2, y2));
};

const drawTexts = (doc: jsPDF) => {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.text(INSTRUCTIONS, SHEET.width / 2, 12, { align: "center" });

  const width = (FACE.printHeight * FACE.width) / FACE.height;
  doc.addImage(
    renderFace(),
    "PNG",
    (SHEET.width - width) / 2,
    SHEET.height - 15,
    width,
    FACE.printHeight,
  );
};

export const createZinePdf = async (
  slots: ZineSlots,
  signal: AbortSignal,
): Promise<Blob> => {
  const { jsPDF } = await guard(
    () => import("jspdf"),
    "não foi possível carregar o gerador de pdf. confira sua conexão e tente de novo.",
  );
  const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  doc.setProperties({ title: "zine" });
  doc.setDrawColor(...INK_RGB);
  doc.setTextColor(...INK_RGB);

  for (const { index, x, y, width, height, upsideDown } of SHEET_CELLS) {
    signal.throwIfAborted();
    const slot = slots[index];
    if (!slot) continue;
    const page = await guard(
      () => renderPage(slot, upsideDown),
      `não foi possível usar a foto ${describeOwner(index)}. volte, troque essa foto e gere de novo.`,
    );
    doc.addImage(page, "JPEG", x, y, width, height);
  }

  return guard(async () => {
    drawGuides(doc);
    drawTexts(doc);
    return doc.output("blob");
  }, "não foi possível montar o pdf. tente de novo.");
};
