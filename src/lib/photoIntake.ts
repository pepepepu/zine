import type { ZineSlot } from "../context/zineStore";
import { createPreview, getImageSize, loadImage } from "./imageRender";
import { DEFAULT_TRANSFORM, type Size } from "./imageTransform";
import { getPrintSize } from "./printSize";
import { PhotoTooLargeError } from "./uploadPlan";
import { MAX_PIXELS } from "./zineLayout";

const CAMERA_TYPE = /^image\/(jpeg|heic|heif)$/;
const CAMERA_EXTENSION = /\.(jpe?g|heic|heif)$/i;

const createId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

const getOutputType = ({ type, name }: File) =>
  CAMERA_TYPE.test(type) || (!type && CAMERA_EXTENSION.test(name))
    ? "image/jpeg"
    : "image/png";

const reduce = async (image: HTMLImageElement, size: Size, type: string) => {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(image, 0, 0, size.width, size.height);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, type, 0.92),
  );
  canvas.width = 0;
  canvas.height = 0;
  return blob;
};

export const preparePhoto = async (file: File): Promise<ZineSlot> => {
  const fileUrl = URL.createObjectURL(file);
  try {
    const image = await loadImage(fileUrl);
    const size = getImageSize(image);
    if (size.width * size.height > MAX_PIXELS) throw new PhotoTooLargeError();
    const preview = await createPreview(image, DEFAULT_TRANSFORM);
    const target = getPrintSize(size);
    const reduced =
      target === size ? null : await reduce(image, target, getOutputType(file));
    const original = reduced ?? file;
    return {
      id: createId(),
      original,
      originalUrl: URL.createObjectURL(original),
      preview,
      previewUrl: URL.createObjectURL(preview),
      transform: DEFAULT_TRANSFORM,
    };
  } finally {
    URL.revokeObjectURL(fileUrl);
  }
};
