import { MAX_FILE_SIZE, READING_ORDER, SLOT_COUNT, plural } from "./zineLayout";

export interface UploadReport {
  notImage: number;
  tooLarge: number;
  unreadable: number;
  overflow: number;
}

export interface UploadProgress {
  current: number;
  total: number;
}

interface PhotoReceiver<Photo> {
  prepare: (file: File) => Promise<Photo>;
  place: (index: number, photo: Photo) => void;
  release: (photo: Photo) => void;
  getFilled: () => boolean[];
  isActive: () => boolean;
  onProgress: (progress: UploadProgress) => void;
}

export class PhotoTooLargeError extends Error {}

const IMAGE_EXTENSION = /\.(jpe?g|png|webp|gif|avif|heic|heif|bmp)$/i;

const isImage = (file: File) =>
  file.type ? file.type.startsWith("image/") : IMAGE_EXTENSION.test(file.name);

const findTarget = (
  filled: boolean[],
  start: number | null,
  hasPlaced: boolean,
) => {
  if (start !== null && !hasPlaced) return start;
  const position = start === null ? 0 : READING_ORDER.indexOf(start);
  return [
    ...READING_ORDER.slice(position),
    ...READING_ORDER.slice(0, position),
  ].find((index) => !filled[index]);
};

export const receivePhotos = async <Photo>(
  files: File[],
  start: number | null,
  receiver: PhotoReceiver<Photo>,
): Promise<UploadReport> => {
  const images = files.filter(isImage);
  const accepted = images.filter((file) => file.size <= MAX_FILE_SIZE);
  const report: UploadReport = {
    notImage: files.length - images.length,
    tooLarge: images.length - accepted.length,
    unreadable: 0,
    overflow: 0,
  };
  let hasPlaced = false;
  const getTarget = () => findTarget(receiver.getFilled(), start, hasPlaced);

  for (const [order, file] of accepted.entries()) {
    if (!receiver.isActive()) break;
    if (getTarget() === undefined) {
      report.overflow = accepted.length - order;
      break;
    }
    receiver.onProgress({ current: order + 1, total: accepted.length });
    let photo: Photo;
    try {
      photo = await receiver.prepare(file);
    } catch (error) {
      if (error instanceof PhotoTooLargeError) report.tooLarge += 1;
      else report.unreadable += 1;
      continue;
    }
    const target = getTarget();
    if (!receiver.isActive() || target === undefined) {
      receiver.release(photo);
      if (target === undefined) report.overflow = accepted.length - order;
      break;
    }
    receiver.place(target, photo);
    hasPlaced = true;
  }
  return report;
};

export const describeRejections = ({
  notImage,
  tooLarge,
  unreadable,
  overflow,
}: UploadReport) =>
  [
    unreadable > 0 &&
      `${plural(unreadable, "foto não abre neste navegador: salve como jpg e envie", "fotos não abrem neste navegador: salve como jpg e envie")} de novo.`,
    notImage > 0 &&
      `${plural(notImage, "arquivo não é imagem e ficou", "arquivos não são imagem e ficaram")} de fora.`,
    tooLarge > 0 &&
      `${plural(tooLarge, "foto passou de 30 MB ou 50 megapixels e ficou", "fotos passaram de 30 MB ou 50 megapixels e ficaram")} de fora.`,
    overflow > 0 &&
      `${plural(overflow, "foto não coube", "fotos não couberam")} porque o zine tem ${SLOT_COUNT} páginas.`,
  ]
    .filter(Boolean)
    .join(" ");
