import { IDBFactory } from "fake-indexeddb";
import "fake-indexeddb/auto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_TRANSFORM } from "./imageTransform";
import { swapItems } from "./slotOrder";
import type { StoredPhoto } from "./zineStorage";

const EMPTY: (StoredPhoto | null)[] = Array(8).fill(null);

const createPhoto = (id: string, zoom = 1): StoredPhoto => ({
  id,
  original: new Blob([`foto ${id}`], { type: "image/png" }),
  preview: new Blob([`prévia ${id}`], { type: "image/jpeg" }),
  transform: { ...DEFAULT_TRANSFORM, zoom },
});

const reopen = () => {
  vi.resetModules();
  return import("./zineStorage");
};

const describePhotos = (photos: (StoredPhoto | null)[]) =>
  Promise.all(
    photos.map(
      async (photo) =>
        photo && [
          await photo.original.text(),
          photo.original.type,
          await photo.preview.text(),
          photo.transform.zoom,
        ],
    ),
  );

beforeEach(() => {
  vi.stubGlobal("indexedDB", new IDBFactory());
});

describe("zine guardado no aparelho", () => {
  it("começa vazio", async () => {
    const { loadZine } = await reopen();
    expect(await loadZine()).toEqual(EMPTY);
  });

  it("devolve fotos, ordem e enquadramento ao reabrir", async () => {
    const { saveZine } = await reopen();
    const photos = [...EMPTY];
    photos[0] = createPhoto("a", 2);
    photos[7] = createPhoto("b");
    await saveZine(photos);
    await saveZine(swapItems(photos, 0, 3));

    const { loadZine } = await reopen();
    const loaded = await describePhotos(await loadZine());
    expect(loaded).toEqual([
      null,
      null,
      null,
      ["foto a", "image/png", "prévia a", 2],
      null,
      null,
      null,
      ["foto b", "image/png", "prévia b", 1],
    ]);
  });

  it("apaga do aparelho as fotos removidas ao recomeçar", async () => {
    const { loadZine, saveZine } = await reopen();
    await saveZine([createPhoto("a"), ...EMPTY.slice(1)]);
    await saveZine(EMPTY);
    expect(await loadZine()).toEqual(EMPTY);

    const keys = await new Promise((resolve, reject) => {
      const opening = indexedDB.open("zine");
      opening.onerror = () => reject(opening.error);
      opening.onsuccess = () => {
        const request = opening.result
          .transaction("originals")
          .objectStore("originals")
          .getAllKeys();
        request.onsuccess = () => resolve(request.result);
      };
    });
    expect(keys).toEqual([]);
  });

  it("rejeita quando o navegador não deixa guardar", async () => {
    vi.stubGlobal("indexedDB", undefined);
    const { loadZine } = await reopen();
    await expect(loadZine()).rejects.toThrow();
  });
});
