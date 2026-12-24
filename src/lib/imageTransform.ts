import { PAPER_HEX } from "./theme";

export type Rotation = 0 | 90 | 180 | 270;

export interface ZineTransform {
  zoom: number;
  panX: number;
  panY: number;
  rotation: Rotation;
  flipH: boolean;
}

export interface Size {
  width: number;
  height: number;
}

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 3;

export const FRAME: Size = { width: 2, height: 3 };

export const DEFAULT_TRANSFORM: ZineTransform = {
  zoom: 1,
  panX: 0,
  panY: 0,
  rotation: 0,
  flipH: false,
};

const clamp = (value: number, limit: number) =>
  Math.min(limit, Math.max(-limit, value)) + 0;

export const getEffectiveSize = (source: Size, rotation: Rotation): Size =>
  rotation % 180 === 0
    ? source
    : { width: source.height, height: source.width };

export const getScale = (
  source: Size,
  transform: ZineTransform,
  frame: Size = FRAME,
) => {
  const effective = getEffectiveSize(source, transform.rotation);
  const cover = Math.max(
    frame.width / effective.width,
    frame.height / effective.height,
  );
  return cover * transform.zoom;
};

export const getPanLimits = (
  source: Size,
  transform: ZineTransform,
  frame: Size = FRAME,
) => {
  const effective = getEffectiveSize(source, transform.rotation);
  const scale = getScale(source, transform, frame);
  return {
    panX: Math.max(0, ((effective.width * scale) / frame.width - 1) / 2),
    panY: Math.max(0, ((effective.height * scale) / frame.height - 1) / 2),
  };
};

export const clampTransform = (
  source: Size,
  transform: ZineTransform,
  frame: Size = FRAME,
): ZineTransform => {
  const zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, transform.zoom));
  const zoomed = { ...transform, zoom };
  const limits = getPanLimits(source, zoomed, frame);
  return {
    ...zoomed,
    panX: clamp(transform.panX, limits.panX),
    panY: clamp(transform.panY, limits.panY),
  };
};

export const panTo = (
  source: Size,
  transform: ZineTransform,
  panX: number,
  panY: number,
) => clampTransform(source, { ...transform, panX, panY });

export const zoomTo = (
  source: Size,
  transform: ZineTransform,
  zoom: number,
) => {
  const next = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom));
  const ratio = next / transform.zoom;
  return clampTransform(source, {
    ...transform,
    zoom: next,
    panX: transform.panX * ratio,
    panY: transform.panY * ratio,
  });
};

export const rotateClockwise = (source: Size, transform: ZineTransform) => {
  const step = transform.flipH ? 270 : 90;
  const rotated: ZineTransform = {
    ...transform,
    rotation: ((transform.rotation + step) % 360) as Rotation,
  };
  const ratio = getScale(source, rotated) / getScale(source, transform);
  return clampTransform(source, {
    ...rotated,
    panX: (-transform.panY * FRAME.height * ratio) / FRAME.width,
    panY: (transform.panX * FRAME.width * ratio) / FRAME.height,
  });
};

export const flipHorizontally = (source: Size, transform: ZineTransform) =>
  clampTransform(source, {
    ...transform,
    flipH: !transform.flipH,
    panX: -transform.panX,
  });

export const drawTransformed = (
  ctx: CanvasRenderingContext2D,
  image: CanvasImageSource,
  source: Size,
  transform: ZineTransform,
  frame: Size,
  background = PAPER_HEX,
) => {
  const safe = clampTransform(source, transform, frame);
  const scale = getScale(source, safe, frame);
  const width = source.width * scale;
  const height = source.height * scale;

  ctx.save();
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, frame.width, frame.height);
  ctx.translate(
    frame.width / 2 + safe.panX * frame.width,
    frame.height / 2 + safe.panY * frame.height,
  );
  ctx.scale(safe.flipH ? -1 : 1, 1);
  ctx.rotate((safe.rotation * Math.PI) / 180);
  ctx.drawImage(image, -width / 2, -height / 2, width, height);
  ctx.restore();
};
