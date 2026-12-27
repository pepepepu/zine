import { createContext, useContext } from "react";
import type { ZineTransform } from "../lib/imageTransform";
import type { SaveStatus } from "../lib/saveQueue";
import type { UploadProgress } from "../lib/uploadPlan";
import type { StoredPhoto } from "../lib/zineStorage";

export interface ZineSlot extends StoredPhoto {
  originalUrl: string;
  previewUrl: string;
}

export type ZineSlots = (ZineSlot | null)[];

export interface ZineStore {
  slots: ZineSlots;
  progress: UploadProgress | null;
  notice: string;
  saveStatus: SaveStatus;
  setNotice: (notice: string) => void;
  addPhotos: (files: File[], start: number | null) => Promise<string>;
  updateTransform: (
    index: number,
    transform: ZineTransform,
    image: HTMLImageElement,
  ) => Promise<void>;
  removePhoto: (index: number) => void;
  swapSlots: (from: number, to: number) => void;
  clearZine: () => void;
}

export const ZineContext = createContext<ZineStore | null>(null);

export const useZine = () => {
  const store = useContext(ZineContext);
  if (!store) throw new Error("useZine precisa estar dentro de ZineProvider");
  return store;
};
