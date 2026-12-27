import type { ZineTransform } from "./imageTransform";
import { SLOT_COUNT } from "./zineLayout";

export interface StoredPhoto {
  id: string;
  original: Blob;
  preview: Blob;
  transform: ZineTransform;
}

interface OriginalRecord {
  bytes: ArrayBuffer;
  type: string;
}

interface LayoutRecord {
  id: string;
  preview: ArrayBuffer;
  transform: ZineTransform;
}

const DATABASE = "zine";
const ORIGINALS = "originals";
const LAYOUT = "layout";
const LAYOUT_KEY = "current";
const OPEN_TIMEOUT = 3000;
const PREVIEW_TYPE = "image/jpeg";

let connection: Promise<IDBDatabase> | null = null;

const settle = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    let isLate = false;
    const timer = setTimeout(() => {
      isLate = true;
      reject(new Error("armazenamento sem resposta"));
    }, OPEN_TIMEOUT);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(ORIGINALS);
      request.result.createObjectStore(LAYOUT);
    };
    request.onerror = () => {
      clearTimeout(timer);
      reject(request.error);
    };
    request.onsuccess = () => {
      clearTimeout(timer);
      const database = request.result;
      if (isLate) {
        database.close();
        return;
      }
      database.onclose = () => {
        connection = null;
      };
      database.onversionchange = () => {
        database.close();
        connection = null;
      };
      resolve(database);
    };
  });

const connect = () => {
  connection ??= open();
  return connection;
};

const withRetry = async <T>(task: (database: IDBDatabase) => Promise<T>) => {
  try {
    return await task(await connect());
  } catch {
    connection = null;
    return task(await connect());
  }
};

export const loadZine = () =>
  withRetry(async (database): Promise<(StoredPhoto | null)[]> => {
    const transaction = database.transaction([ORIGINALS, LAYOUT]);
    const originals = transaction.objectStore(ORIGINALS);
    const layout: (LayoutRecord | null)[] =
      (await settle(transaction.objectStore(LAYOUT).get(LAYOUT_KEY))) ?? [];
    return Promise.all(
      Array.from({ length: SLOT_COUNT }, async (_, index) => {
        const page = layout[index];
        if (!page) return null;
        const original: OriginalRecord | undefined = await settle(
          originals.get(page.id),
        );
        return original
          ? {
              id: page.id,
              original: new Blob([original.bytes], { type: original.type }),
              preview: new Blob([page.preview], { type: PREVIEW_TYPE }),
              transform: page.transform,
            }
          : null;
      }),
    );
  });

export const saveZine = (photos: (StoredPhoto | null)[]) =>
  withRetry(async (database) => {
    const storedIds = await settle(
      database.transaction(ORIGINALS).objectStore(ORIGINALS).getAllKeys(),
    );
    const added: { id: string; record: OriginalRecord }[] = [];
    const layout: (LayoutRecord | null)[] = [];
    for (const photo of photos) {
      if (!photo) {
        layout.push(null);
        continue;
      }
      const { id, original, preview, transform } = photo;
      layout.push({ id, transform, preview: await preview.arrayBuffer() });
      if (storedIds.includes(id)) continue;
      const bytes = await original.arrayBuffer();
      added.push({ id, record: { bytes, type: original.type } });
    }

    const usedIds = photos.map((photo) => photo?.id);
    const transaction = database.transaction([ORIGINALS, LAYOUT], "readwrite");
    const finished = new Promise<void>((resolve, reject) => {
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
    });
    const originals = transaction.objectStore(ORIGINALS);
    storedIds
      .filter((id) => !usedIds.includes(String(id)))
      .forEach((id) => originals.delete(id));
    added.forEach(({ id, record }) => originals.put(record, id));
    transaction.objectStore(LAYOUT).put(layout, LAYOUT_KEY);
    await finished;
  });
