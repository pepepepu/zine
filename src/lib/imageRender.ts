import {
  drawTransformed,
  type Size,
  type ZineTransform,
} from "./imageTransform";

const PREVIEW_SIZE: Size = { width: 480, height: 720 };

interface RenderOptions {
  upsideDown?: boolean;
  background?: string;
}

export const getImageSize = (image: HTMLImageElement): Size => ({
  width: image.naturalWidth,
  height: image.naturalHeight,
});

export const loadImage = (url: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () =>
      image.naturalWidth > 0 && image.naturalHeight > 0
        ? resolve(image)
        : reject(new Error("imagem sem dimensões"));
    image.onerror = () => reject(new Error("imagem ilegível"));
    image.src = url;
  });

export const renderToCanvas = (
  image: HTMLImageElement,
  transform: ZineTransform,
  size: Size,
  { upsideDown = false, background }: RenderOptions = {},
) => {
  const canvas = document.createElement("canvas");
  canvas.width = size.width;
  canvas.height = size.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("canvas indisponível");
  if (upsideDown) {
    ctx.translate(size.width, size.height);
    ctx.rotate(Math.PI);
  }
  drawTransformed(ctx, image, getImageSize(image), transform, size, background);
  return canvas;
};

export const createPreviewUrl = async (
  image: HTMLImageElement,
  transform: ZineTransform,
) => {
  const canvas = renderToCanvas(image, transform, PREVIEW_SIZE);
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85),
  );
  if (!blob) throw new Error("prévia não gerada");
  return URL.createObjectURL(blob);
};
