export const SLOT_COUNT = 8;
export const MAX_FILE_SIZE = 5 * 1024 * 1024;

export const PAGE_LABELS = [
  "Capa",
  "Verso",
  "Pág 6",
  "Pág 5",
  "Pág 1",
  "Pág 2",
  "Pág 3",
  "Pág 4",
];

export const SHEET_ORDER = [0, 1, 2, 3, 4, 5, 6, 7];
export const READING_ORDER = [0, 4, 5, 6, 7, 3, 2, 1];

const VERSO = 1;

export const describeOwner = (index: number) =>
  `${index === VERSO ? "do" : "da"} ${PAGE_LABELS[index]}`;

export const plural = (count: number, one: string, many: string) =>
  `${count} ${count === 1 ? one : many}`;
