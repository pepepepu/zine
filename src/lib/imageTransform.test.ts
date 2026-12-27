import { describe, expect, it } from "vitest";
import {
  DEFAULT_TRANSFORM,
  FRAME,
  MAX_ZOOM,
  MIN_ZOOM,
  clampTransform,
  flipHorizontally,
  getEffectiveSize,
  getPanLimits,
  getScale,
  panTo,
  rotateClockwise,
  zoomTo,
  type Rotation,
  type Size,
  type ZineTransform,
} from "./imageTransform";

const PORTRAIT: Size = { width: 2000, height: 3000 };
const LANDSCAPE: Size = { width: 3000, height: 2000 };
const PANORAMA: Size = { width: 6000, height: 1000 };
const TALL: Size = { width: 1000, height: 6000 };

const SOURCES = [PORTRAIT, LANDSCAPE, PANORAMA, TALL];
const ROTATIONS: Rotation[] = [0, 90, 180, 270];

const expectFrameCovered = (source: Size, transform: ZineTransform) => {
  const scale = getScale(source, transform);
  const { width, height } = getEffectiveSize(source, transform.rotation);
  const slackX = (width * scale - FRAME.width) / 2;
  const slackY = (height * scale - FRAME.height) / 2;
  expect(Math.abs(transform.panX * FRAME.width)).toBeLessThanOrEqual(
    slackX + 1e-9,
  );
  expect(Math.abs(transform.panY * FRAME.height)).toBeLessThanOrEqual(
    slackY + 1e-9,
  );
};

describe("limites de zoom", () => {
  it("fica entre 1 e 3 vezes", () => {
    expect([MIN_ZOOM, MAX_ZOOM]).toEqual([1, 3]);
    expect(zoomTo(PORTRAIT, DEFAULT_TRANSFORM, 0.2).zoom).toBe(1);
    expect(zoomTo(PORTRAIT, DEFAULT_TRANSFORM, 2).zoom).toBe(2);
    expect(zoomTo(PORTRAIT, DEFAULT_TRANSFORM, 9).zoom).toBe(3);
  });

  it("aproxima sem perder o ponto central", () => {
    const start = panTo(PORTRAIT, { ...DEFAULT_TRANSFORM, zoom: 2 }, 0.2, -0.1);
    const zoomed = zoomTo(PORTRAIT, start, 3);
    expect(zoomed.panX).toBeCloseTo(0.3);
    expect(zoomed.panY).toBeCloseTo(-0.15);
  });

  it("recentraliza ao voltar para o zoom mínimo", () => {
    const moved = panTo(PORTRAIT, { ...DEFAULT_TRANSFORM, zoom: 3 }, 1, 1);
    expect(zoomTo(PORTRAIT, moved, 1)).toEqual(DEFAULT_TRANSFORM);
  });
});

describe("limites de enquadramento", () => {
  it("não move uma foto 2:3 sem zoom", () => {
    expect(panTo(PORTRAIT, DEFAULT_TRANSFORM, 5, -5)).toEqual(
      DEFAULT_TRANSFORM,
    );
  });

  it("libera só o lado que sobra", () => {
    expect(getPanLimits(LANDSCAPE, DEFAULT_TRANSFORM)).toEqual({
      panX: 0.625,
      panY: 0,
    });
    const moved = panTo(LANDSCAPE, DEFAULT_TRANSFORM, -5, 5);
    expect([moved.panX, moved.panY]).toEqual([-0.625, 0]);
  });

  it("nunca deixa a moldura descoberta", () => {
    for (const source of SOURCES)
      for (const rotation of ROTATIONS)
        for (const zoom of [0.5, 1, 1.7, 3, 8])
          for (const pan of [-10, -0.3, 0, 0.3, 10])
            expectFrameCovered(
              source,
              clampTransform(source, {
                zoom,
                rotation,
                panX: pan,
                panY: -pan,
                flipH: false,
              }),
            );
  });
});

describe("girar e espelhar", () => {
  it("cobre a moldura em cada giro e volta ao início depois de quatro", () => {
    let transform = panTo(
      PORTRAIT,
      { ...DEFAULT_TRANSFORM, zoom: 3 },
      0.1,
      0.05,
    );
    const start = transform;
    const rotations = [1, 2, 3, 4].map(() => {
      transform = rotateClockwise(PORTRAIT, transform);
      expectFrameCovered(PORTRAIT, transform);
      return transform.rotation;
    });
    expect(rotations).toEqual([90, 180, 270, 0]);
    expect(transform.panX).toBeCloseTo(start.panX);
    expect(transform.panY).toBeCloseTo(start.panY);
  });

  it("desfaz o espelhamento ao repetir", () => {
    const start = panTo(LANDSCAPE, DEFAULT_TRANSFORM, 0.4, 0);
    const flipped = flipHorizontally(LANDSCAPE, start);
    expect(flipped).toMatchObject({ flipH: true, panX: -0.4 });
    expect(flipHorizontally(LANDSCAPE, flipped)).toEqual(start);
  });
});
