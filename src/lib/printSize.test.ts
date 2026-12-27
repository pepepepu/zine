import { describe, expect, it } from "vitest";
import {
  DEFAULT_TRANSFORM,
  MAX_ZOOM,
  getScale,
  type Rotation,
  type Size,
} from "./imageTransform";
import { PRINT_PAGE, getPrintSize } from "./printSize";
import { SHEET_CELLS } from "./sheetGeometry";

const PHOTOS: Record<string, Size> = {
  "12 mp": { width: 4032, height: 3024 },
  "24 mp": { width: 5712, height: 4284 },
  "48 mp": { width: 6048, height: 8064 },
  "50 mp": { width: 8192, height: 6144 },
  quadrada: { width: 6000, height: 6000 },
  panorama: { width: 12000, height: 3900 },
};

const ROTATIONS: Rotation[] = [0, 90, 180, 270];

describe("redução das fotos", () => {
  it("mantém a página impressa em cerca de 314 dpi", () => {
    const dpi = (PRINT_PAGE.width / SHEET_CELLS[0].width) * 25.4;
    expect(Math.round(dpi)).toBe(314);
  });

  it.each(Object.entries(PHOTOS))(
    "não amplia pixels no zoom máximo: %s",
    (_, photo) => {
      const reduced = getPrintSize(photo);
      ROTATIONS.forEach((rotation) => {
        const transform = { ...DEFAULT_TRANSFORM, zoom: MAX_ZOOM, rotation };
        const before = getScale(photo, transform, PRINT_PAGE);
        const after = getScale(reduced, transform, PRINT_PAGE);
        expect(after).toBeLessThanOrEqual(Math.max(1, before));
      });
    },
  );

  it("reduz fotos de 24 e 48 megapixels sem deformar", () => {
    expect(getPrintSize(PHOTOS["24 mp"])).toEqual({
      width: 4080,
      height: 3060,
    });
    expect(getPrintSize(PHOTOS["48 mp"])).toEqual({
      width: 3060,
      height: 4080,
    });
  });

  it("não mexe em fotos que já estão no tamanho ou menores", () => {
    expect(getPrintSize(PHOTOS["12 mp"])).toBe(PHOTOS["12 mp"]);
  });

  it("guarda a original quando a versão reduzida não cabe no canvas", () => {
    expect(getPrintSize(PHOTOS.panorama)).toBe(PHOTOS.panorama);
  });
});
