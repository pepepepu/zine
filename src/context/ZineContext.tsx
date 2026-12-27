import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPreview } from "../lib/imageRender";
import type { ZineTransform } from "../lib/imageTransform";
import { preparePhoto } from "../lib/photoIntake";
import { createSaveQueue, type SaveStatus } from "../lib/saveQueue";
import { swapItems } from "../lib/slotOrder";
import {
  describeRejections,
  receivePhotos,
  type UploadProgress,
} from "../lib/uploadPlan";
import { SLOT_COUNT } from "../lib/zineLayout";
import { loadZine, saveZine } from "../lib/zineStorage";
import {
  ZineContext,
  type ZineSlot,
  type ZineSlots,
  type ZineStore,
} from "./zineStore";

interface ZineSession {
  slots: ZineSlots;
  canSave: boolean;
}

const createEmptySlots = (): ZineSlots => Array(SLOT_COUNT).fill(null);

const releaseSlot = (slot: ZineSlot | null) => {
  if (!slot) return;
  URL.revokeObjectURL(slot.previewUrl);
  URL.revokeObjectURL(slot.originalUrl);
};

const refuseSave = () =>
  Promise.reject(new Error("armazenamento indisponível"));

function ActiveZine({
  session,
  children,
}: {
  session: ZineSession;
  children: ReactNode;
}) {
  const [slots, setSlots] = useState(session.slots);
  const [progress, setProgress] = useState<UploadProgress | null>(null);
  const [notice, setNotice] = useState("");
  const [saveStatus, setSaveStatus] = useState<SaveStatus>(
    session.canSave ? "saved" : "failed",
  );
  const [queueSave] = useState(() =>
    createSaveQueue<ZineSlots>(
      session.canSave ? saveZine : refuseSave,
      setSaveStatus,
    ),
  );
  const slotsRef = useRef(slots);
  const batchRef = useRef(0);
  const uploadsRef = useRef<Promise<unknown>>(Promise.resolve());

  const commit = useCallback(
    (next: ZineSlots) => {
      slotsRef.current = next;
      setSlots(next);
      queueSave(next);
    },
    [queueSave],
  );

  const replaceSlot = useCallback(
    (index: number, slot: ZineSlot | null) => {
      const next = [...slotsRef.current];
      next[index] = slot;
      commit(next);
    },
    [commit],
  );

  const addPhotos = useCallback(
    (files: File[], start: number | null) => {
      const batch = batchRef.current;
      const isActive = () => batchRef.current === batch;
      const upload = uploadsRef.current.then(async () => {
        if (isActive()) setNotice("");
        const report = await receivePhotos(files, start, {
          prepare: preparePhoto,
          place: (index, photo) => {
            const previous = slotsRef.current[index];
            replaceSlot(index, photo);
            releaseSlot(previous);
          },
          release: releaseSlot,
          getFilled: () => slotsRef.current.map((slot) => slot !== null),
          isActive,
          onProgress: setProgress,
        });
        setProgress(null);
        if (!isActive()) return "";
        const rejections = describeRejections(report);
        setNotice(rejections);
        return rejections;
      });
      uploadsRef.current = upload;
      return upload;
    },
    [replaceSlot],
  );

  const updateTransform = useCallback(
    async (
      index: number,
      transform: ZineTransform,
      image: HTMLImageElement,
    ) => {
      const id = slotsRef.current[index]?.id;
      const preview = await createPreview(image, transform);
      const current = slotsRef.current.findIndex((slot) => slot?.id === id);
      const slot = slotsRef.current[current];
      if (!slot) return;
      const previewUrl = URL.createObjectURL(preview);
      replaceSlot(current, { ...slot, preview, previewUrl, transform });
      URL.revokeObjectURL(slot.previewUrl);
    },
    [replaceSlot],
  );

  const removePhoto = useCallback(
    (index: number) => {
      const previous = slotsRef.current[index];
      if (!previous) return;
      replaceSlot(index, null);
      releaseSlot(previous);
    },
    [replaceSlot],
  );

  const swapSlots = useCallback(
    (from: number, to: number) => {
      if (from === to) return;
      commit(swapItems(slotsRef.current, from, to));
    },
    [commit],
  );

  const clearZine = useCallback(() => {
    const previous = slotsRef.current;
    batchRef.current += 1;
    setNotice("");
    commit(createEmptySlots());
    previous.forEach(releaseSlot);
  }, [commit]);

  const isAtRisk =
    saveStatus !== "saved" && slots.some((slot) => slot !== null);

  useEffect(() => {
    if (!isAtRisk) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [isAtRisk]);

  const store = useMemo<ZineStore>(
    () => ({
      slots,
      progress,
      notice,
      saveStatus,
      setNotice,
      addPhotos,
      updateTransform,
      removePhoto,
      swapSlots,
      clearZine,
    }),
    [
      slots,
      progress,
      notice,
      saveStatus,
      addPhotos,
      updateTransform,
      removePhoto,
      swapSlots,
      clearZine,
    ],
  );

  return <ZineContext value={store}>{children}</ZineContext>;
}

export function ZineProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<ZineSession | null>(null);

  useEffect(() => {
    let isActive = true;
    loadZine().then(
      (photos) => {
        if (!isActive) return;
        const slots = photos.map(
          (photo) =>
            photo && {
              ...photo,
              originalUrl: URL.createObjectURL(photo.original),
              previewUrl: URL.createObjectURL(photo.preview),
            },
        );
        setSession({ slots, canSave: true });
      },
      () => {
        if (isActive) setSession({ slots: createEmptySlots(), canSave: false });
      },
    );
    return () => {
      isActive = false;
    };
  }, []);

  return session && <ActiveZine session={session}>{children}</ActiveZine>;
}
