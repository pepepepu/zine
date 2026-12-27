export type SaveStatus = "saved" | "saving" | "failed";

export const createSaveQueue = <T>(
  save: (value: T) => Promise<void>,
  onStatus: (status: SaveStatus) => void,
) => {
  let pending: { value: T } | null = null;
  let isRunning = false;

  const run = async () => {
    isRunning = true;
    let status: SaveStatus = "saved";
    while (pending) {
      const { value } = pending;
      pending = null;
      try {
        await save(value);
        status = "saved";
      } catch {
        status = "failed";
      }
    }
    isRunning = false;
    onStatus(status);
  };

  return (value: T) => {
    pending = { value };
    onStatus("saving");
    if (!isRunning) void run();
  };
};
