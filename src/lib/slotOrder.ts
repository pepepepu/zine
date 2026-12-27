export const swapItems = <T>(items: T[], from: number, to: number): T[] => {
  const next = [...items];
  [next[from], next[to]] = [next[to], next[from]];
  return next;
};
