import { describe, expect, it, vi } from "vitest";
import { createSaveQueue, type SaveStatus } from "./saveQueue";

const createQueue = (save: (value: string) => Promise<void>) => {
  const statuses: SaveStatus[] = [];
  const queue = createSaveQueue(save, (status) => statuses.push(status));
  const settle = () =>
    vi.waitFor(() => expect(statuses.at(-1)).not.toBe("saving"));
  return { queue, statuses, settle };
};

describe("fila de gravação", () => {
  it("grava uma de cada vez e termina na versão mais nova", async () => {
    const saved: string[] = [];
    const { queue, statuses, settle } = createQueue(async (value) => {
      await Promise.resolve();
      saved.push(value);
    });
    ["a", "b", "c"].forEach(queue);
    await settle();
    expect(saved).toEqual(["a", "c"]);
    expect(statuses.at(-1)).toBe("saved");
  });

  it("avisa a falha e se recupera na gravação seguinte", async () => {
    const save = vi.fn().mockRejectedValueOnce(new Error("sem espaço"));
    const { queue, statuses, settle } = createQueue(save);
    queue("a");
    await settle();
    expect(statuses.at(-1)).toBe("failed");
    queue("b");
    await settle();
    expect(statuses.at(-1)).toBe("saved");
  });
});
