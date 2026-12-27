import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ZineSlots } from "../context/zineStore";
import { DEFAULT_TRANSFORM } from "./imageTransform";
import { createZinePdf } from "./zinePdf";
import { PAGE_LABELS } from "./zineLayout";

const { addImage, loadImage } = vi.hoisted(() => ({
  addImage: vi.fn(),
  loadImage: vi.fn(),
}));

vi.mock("jspdf", () => ({
  jsPDF: class {
    addImage = addImage;
    setProperties() {}
    setDrawColor() {}
    setTextColor() {}
    setLineWidth() {}
    setLineDashPattern() {}
    setFont() {}
    setFontSize() {}
    rect() {}
    line() {}
    circle() {}
    text() {}
    output() {
      return new Blob(["pdf"]);
    }
  },
}));

vi.mock("./imageRender", () => ({
  loadImage,
  renderToCanvas: (
    photo: string,
    _transform: unknown,
    _size: unknown,
    { upsideDown }: { upsideDown: boolean },
  ) => ({
    toBlob: (resolve: (blob: Blob) => void) =>
      resolve(new Blob([`${photo}|${upsideDown ? 180 : 0}`])),
  }),
}));

const createSlots = (): ZineSlots =>
  PAGE_LABELS.map((label) => ({
    id: label,
    original: new Blob(),
    preview: new Blob(),
    originalUrl: label,
    previewUrl: label,
    transform: DEFAULT_TRANSFORM,
  }));

const getPrintedPages = () =>
  addImage.mock.calls
    .filter(([, format]) => format === "JPEG")
    .map(([bytes, , ...box]) => [new TextDecoder().decode(bytes), ...box]);

beforeEach(() => {
  loadImage.mockImplementation(async (url: string) => url);
  vi.stubGlobal("Path2D", class {});
  vi.stubGlobal("document", {
    createElement: () => ({
      getContext: () => ({ scale() {}, fill() {} }),
      toDataURL: () => "data:image/png;base64,",
    }),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

describe("pdf do zine", () => {
  it("imprime cada foto na célula e na rotação da sua página", async () => {
    await createZinePdf(createSlots(), new AbortController().signal);
    expect(getPrintedPages()).toEqual([
      ["Capa|180", 38.5, 25, 55, 82.5],
      ["Verso|180", 93.5, 25, 55, 82.5],
      ["Pág 6|180", 148.5, 25, 55, 82.5],
      ["Pág 5|180", 203.5, 25, 55, 82.5],
      ["Pág 1|0", 38.5, 107.5, 55, 82.5],
      ["Pág 2|0", 93.5, 107.5, 55, 82.5],
      ["Pág 3|0", 148.5, 107.5, 55, 82.5],
      ["Pág 4|0", 203.5, 107.5, 55, 82.5],
    ]);
  });

  it("deixa páginas vazias em branco sem deslocar as outras", async () => {
    const slots = createSlots().map((slot, index) =>
      index === 1 || index === 6 ? slot : null,
    );
    await createZinePdf(slots, new AbortController().signal);
    expect(getPrintedPages()).toEqual([
      ["Verso|180", 93.5, 25, 55, 82.5],
      ["Pág 3|0", 148.5, 107.5, 55, 82.5],
    ]);
  });

  it("diz qual página tem a foto que não abre", async () => {
    loadImage.mockImplementation(async (url: string) => {
      if (url === "Verso") throw new Error("imagem ilegível");
      return url;
    });
    await expect(
      createZinePdf(createSlots(), new AbortController().signal),
    ).rejects.toThrow("não foi possível usar a foto do Verso");
  });
});
