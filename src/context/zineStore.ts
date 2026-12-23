import { createContext, useContext } from "react";
import type { ZineTransform } from "../lib/imageTransform";

export const SLOT_COUNT = 8;

export interface ZineSlot {
  originalUrl: string;
  previewUrl: string;
  transform: ZineTransform;
}

export type ZineSlots = (ZineSlot | null)[];

export interface ZineStore {
  slots: ZineSlots;
  setPhoto: (index: number, file: Blob) => void;
  updateTransform: (
    index: number,
    transform: ZineTransform,
    image?: HTMLImageElement,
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
