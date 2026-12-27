import { MAX_ZOOM, type Size } from "./imageTransform";

export const PRINT_PAGE: Size = { width: 680, height: 1020 };

const MIN_SHORT_SIDE = PRINT_PAGE.height * MAX_ZOOM;
const MAX_CANVAS_PIXELS = 4096 * 4096;

export const getPrintSize = (source: Size): Size => {
  const ratio = MIN_SHORT_SIDE / Math.min(source.width, source.height);
  if (ratio >= 1) return source;
  const reduced = {
    width: Math.ceil(source.width * ratio),
    height: Math.ceil(source.height * ratio),
  };
  return reduced.width * reduced.height > MAX_CANVAS_PIXELS ? source : reduced;
};
