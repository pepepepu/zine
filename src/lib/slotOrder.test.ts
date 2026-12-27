import { describe, expect, it } from "vitest";
import { swapItems } from "./slotOrder";

describe("troca de ordem", () => {
  it("troca duas fotos e mantém as outras no lugar", () => {
    expect(swapItems(["a", "b", "c", "d"], 0, 2)).toEqual(["c", "b", "a", "d"]);
  });

  it("dá o mesmo resultado nos dois sentidos", () => {
    const photos = ["a", "b", "c", "d"];
    expect(swapItems(photos, 3, 1)).toEqual(swapItems(photos, 1, 3));
  });

  it("move uma foto para uma página vazia", () => {
    expect(swapItems(["a", null, "c"], 0, 1)).toEqual([null, "a", "c"]);
  });

  it("leva junto o enquadramento e não altera a lista original", () => {
    const cover = { url: "capa", zoom: 2 };
    const back = { url: "verso", zoom: 1 };
    const photos = [cover, back];
    const swapped = swapItems(photos, 0, 1);
    expect(swapped[0]).toBe(back);
    expect(swapped[1]).toBe(cover);
    expect(photos).toEqual([cover, back]);
  });
});
