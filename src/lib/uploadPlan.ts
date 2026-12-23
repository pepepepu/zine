import { MAX_FILE_SIZE, READING_ORDER, SLOT_COUNT, plural } from "./zineLayout";

export interface UploadPlan {
  placements: { index: number; file: File }[];
  notImage: number;
  tooLarge: number;
  overflow: number;
}

const IMAGE_EXTENSION = /\.(jpe?g|png|webp|gif|avif|heic|heif|bmp)$/i;

const isImage = (file: File) =>
  file.type ? file.type.startsWith("image/") : IMAGE_EXTENSION.test(file.name);

const getTargets = (filled: boolean[], start: number | null) => {
  if (start === null) return READING_ORDER.filter((index) => !filled[index]);
  const position = READING_ORDER.indexOf(start);
  const following = [
    ...READING_ORDER.slice(position + 1),
    ...READING_ORDER.slice(0, position),
  ];
  return [start, ...following.filter((index) => !filled[index])];
};

export const planUpload = (
  files: File[],
  filled: boolean[],
  start: number | null = null,
): UploadPlan => {
  const images = files.filter(isImage);
  const accepted = images.filter((file) => file.size <= MAX_FILE_SIZE);
  const targets = getTargets(filled, start);
  const fitting = accepted.slice(0, targets.length);
  return {
    placements: fitting.map((file, order) => ({ index: targets[order], file })),
    notImage: files.length - images.length,
    tooLarge: images.length - accepted.length,
    overflow: accepted.length - fitting.length,
  };
};

export const describeRejections = ({
  notImage,
  tooLarge,
  overflow,
}: UploadPlan) =>
  [
    notImage > 0 &&
      `${plural(notImage, "arquivo não é imagem e ficou", "arquivos não são imagem e ficaram")} de fora.`,
    tooLarge > 0 &&
      `${plural(tooLarge, "foto passou de 5 MB e ficou", "fotos passaram de 5 MB e ficaram")} de fora.`,
    overflow > 0 &&
      `${plural(overflow, "foto não coube", "fotos não couberam")} porque o zine tem ${SLOT_COUNT} páginas.`,
  ]
    .filter(Boolean)
    .join(" ");
