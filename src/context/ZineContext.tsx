import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { createPreviewUrl, loadImage } from "../lib/imageRender";
import { DEFAULT_TRANSFORM, type ZineTransform } from "../lib/imageTransform";
import { SLOT_COUNT } from "../lib/zineLayout";
import {
  ZineContext,
  type ZineSlot,
  type ZineSlots,
  type ZineStore,
} from "./zineStore";

const createEmptySlots = (): ZineSlots => Array(SLOT_COUNT).fill(null);

const releasePreview = (slot: ZineSlot) => {
  if (slot.previewUrl !== slot.originalUrl)
    URL.revokeObjectURL(slot.previewUrl);
};

const releaseSlot = (slot: ZineSlot | null) => {
  if (!slot) return;
  releasePreview(slot);
  URL.revokeObjectURL(slot.originalUrl);
};

export function ZineProvider({ children }: { children: ReactNode }) {
  const [slots, setSlots] = useState<ZineSlots>(createEmptySlots);
  const slotsRef = useRef<ZineSlots>(slots);
  const versionsRef = useRef(new Map<string, number>());
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  const commit = useCallback((next: ZineSlots) => {
    slotsRef.current = next;
    setSlots(next);
  }, []);

  const discard = useCallback((slot: ZineSlot | null) => {
    if (!slot) return;
    versionsRef.current.delete(slot.originalUrl);
    releaseSlot(slot);
  }, []);

  const renderSlot = useCallback(
    async (
      originalUrl: string,
      transform: ZineTransform,
      image?: HTMLImageElement,
    ) => {
      const versions = versionsRef.current;
      const version = (versions.get(originalUrl) ?? 0) + 1;
      versions.set(originalUrl, version);
      const isCurrent = () => versions.get(originalUrl) === version;

      const source = image ?? (await loadImage(originalUrl));
      if (!isCurrent()) return;
      const previewUrl = await createPreviewUrl(source, transform);
      const index = slotsRef.current.findIndex(
        (slot) => slot?.originalUrl === originalUrl,
      );
      const slot = slotsRef.current[index];
      if (!slot || !isCurrent()) {
        URL.revokeObjectURL(previewUrl);
        return;
      }
      const next = [...slotsRef.current];
      next[index] = { originalUrl, previewUrl, transform };
      commit(next);
      releasePreview(slot);
    },
    [commit],
  );

  const setPhoto = useCallback(
    (index: number, file: Blob) => {
      const originalUrl = URL.createObjectURL(file);
      const previous = slotsRef.current[index];
      const next = [...slotsRef.current];
      next[index] = {
        originalUrl,
        previewUrl: originalUrl,
        transform: DEFAULT_TRANSFORM,
      };
      versionsRef.current.set(originalUrl, 0);
      commit(next);
      discard(previous);
      queueRef.current = queueRef.current.then(async () => {
        if (versionsRef.current.get(originalUrl) !== 0) return;
        try {
          await renderSlot(originalUrl, DEFAULT_TRANSFORM);
        } catch {
          return;
        }
      });
    },
    [commit, discard, renderSlot],
  );

  const updateTransform = useCallback(
    async (
      index: number,
      transform: ZineTransform,
      image?: HTMLImageElement,
    ) => {
      const slot = slotsRef.current[index];
      if (slot) await renderSlot(slot.originalUrl, transform, image);
    },
    [renderSlot],
  );

  const removePhoto = useCallback(
    (index: number) => {
      const previous = slotsRef.current[index];
      if (!previous) return;
      const next = [...slotsRef.current];
      next[index] = null;
      commit(next);
      discard(previous);
    },
    [commit, discard],
  );

  const swapSlots = useCallback(
    (from: number, to: number) => {
      if (from === to) return;
      const next = [...slotsRef.current];
      [next[from], next[to]] = [next[to], next[from]];
      commit(next);
    },
    [commit],
  );

  const clearZine = useCallback(() => {
    const previous = slotsRef.current;
    commit(createEmptySlots());
    previous.forEach(discard);
  }, [commit, discard]);

  const store = useMemo<ZineStore>(
    () => ({
      slots,
      setPhoto,
      updateTransform,
      removePhoto,
      swapSlots,
      clearZine,
    }),
    [slots, setPhoto, updateTransform, removePhoto, swapSlots, clearZine],
  );

  return <ZineContext value={store}>{children}</ZineContext>;
}
