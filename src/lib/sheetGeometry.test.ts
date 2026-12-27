import { describe, expect, it } from "vitest";
import { SHEET, SHEET_CELLS } from "./sheetGeometry";
import { PAGE_LABELS, READING_ORDER, SHEET_ORDER } from "./zineLayout";

const SHEET_MAP = [
  { page: "Capa", x: 38.5, y: 25, upsideDown: true },
  { page: "Verso", x: 93.5, y: 25, upsideDown: true },
  { page: "Pág 6", x: 148.5, y: 25, upsideDown: true },
  { page: "Pág 5", x: 203.5, y: 25, upsideDown: true },
  { page: "Pág 1", x: 38.5, y: 107.5, upsideDown: false },
  { page: "Pág 2", x: 93.5, y: 107.5, upsideDown: false },
  { page: "Pág 3", x: 148.5, y: 107.5, upsideDown: false },
  { page: "Pág 4", x: 203.5, y: 107.5, upsideDown: false },
];

const FOLDED_BOOK = [
  "Capa",
  "Pág 1",
  "Pág 2",
  "Pág 3",
  "Pág 4",
  "Pág 5",
  "Pág 6",
  "Verso",
];

describe("folha impressa", () => {
  it("coloca cada página na posição e na rotação certas", () => {
    expect(
      SHEET_CELLS.map(({ index, x, y, upsideDown }) => ({
        page: PAGE_LABELS[index],
        x,
        y,
        upsideDown,
      })),
    ).toEqual(SHEET_MAP);
  });

  it("mantém as 8 células em 2:3 e dentro da folha a4", () => {
    expect(SHEET).toMatchObject({ width: 297, height: 210 });
    SHEET_CELLS.forEach(({ x, y, width, height }) => {
      expect(width / height).toBeCloseTo(2 / 3);
      expect(x).toBeGreaterThanOrEqual(0);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(x + width).toBeLessThanOrEqual(SHEET.width);
      expect(y + height).toBeLessThanOrEqual(SHEET.height);
    });
  });

  it("alinha dobras e corte com as bordas das células", () => {
    expect(SHEET).toMatchObject({
      left: 38.5,
      right: 258.5,
      top: 25,
      middle: 107.5,
      bottom: 190,
      columns: [93.5, 148.5, 203.5],
    });
  });

  it("mostra na tela a mesma disposição da folha", () => {
    expect(SHEET_ORDER.map((index) => PAGE_LABELS[index])).toEqual(
      SHEET_MAP.map(({ page }) => page),
    );
  });
});

describe("ordem de leitura", () => {
  it("vai da capa ao verso", () => {
    expect(READING_ORDER.map((index) => PAGE_LABELS[index])).toEqual(
      FOLDED_BOOK,
    );
  });

  it("segue o contorno da folha dobrada, com todas as páginas em pé", () => {
    const ring = [
      { column: 0, row: 0 },
      { column: 0, row: 1 },
      { column: 1, row: 1 },
      { column: 2, row: 1 },
      { column: 3, row: 1 },
      { column: 3, row: 0 },
      { column: 2, row: 0 },
      { column: 1, row: 0 },
    ];
    const folded = ring.map(({ column, row }) => {
      const cell = SHEET_CELLS.find(
        ({ x, y }) => x === 38.5 + column * 55 && y === 25 + row * 82.5,
      );
      return {
        page: cell && PAGE_LABELS[cell.index],
        upright: cell?.upsideDown === (row === 0),
      };
    });
    expect(folded).toEqual(
      FOLDED_BOOK.map((page) => ({ page, upright: true })),
    );
  });
});
